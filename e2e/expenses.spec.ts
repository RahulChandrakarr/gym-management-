import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { addMember, addPlan, createGym, field, inviteStaffAndTrainer, joinGymAs, removeStaffAndTrainer, sellMembership, signInAs, text, pickGym, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

const GYM = "Expense Gym";
const mainNav = (page: Page) => visible(page.getByRole("navigation", { name: "Main" }));
const card = (page: Page, label: string) => page.getByRole("region", { name: "Profit summary" }).locator("div").filter({ has: page.getByText(label, { exact: true }) });

async function addExpense(page: Page, e: { category: string; amount: string; note?: string }) {
  await field(page, "For").selectOption({ label: e.category });
  await field(page, "Amount (₹)").fill(e.amount);
  if (e.note) await field(page, "Note").fill(e.note);
  await page.getByRole("button", { name: "Add expense" }).click();
}

test("owner records expenses and sees the month's profit or loss", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  await addPlan(page, "Monthly", "30", "30000");
  await addMember(page, { name: "Esha Payer", phone: "9700000001" });
  await sellMembership(page, "Monthly", { pay: true });

  await mainNav(page).getByRole("link", { name: "Expenses" }).click();
  await expect(page.getByRole("heading", { name: "Expenses and profit" })).toBeVisible();
  await expect(card(page, "Collected")).toContainText("₹30,000");
  await expect(card(page, "Profit")).toContainText("₹30,000");
  await expect(text(page, "No expenses recorded.")).toBeVisible();

  await addExpense(page, { category: "Rent", amount: "0" });
  await expect(text(page, "Enter an amount above zero")).toBeVisible();

  await addExpense(page, { category: "Rent", amount: "25,000", note: "December rent" });
  await expect(text(page, "Expense saved.")).toBeVisible();
  await addExpense(page, { category: "Electricity and water", amount: "7000" });
  await expect(page.getByRole("listitem", { name: "Electricity and water ₹7,000" })).toBeVisible();

  await expect(card(page, "Spent")).toContainText("₹32,000");
  await expect(card(page, "Loss")).toContainText("₹2,000");
  await expect(page.getByRole("listitem", { name: "Rent ₹25,000" })).toContainText("December rent · by Vikram Owner");
  await expect(page.getByRole("list", { name: "Spending by category" }).getByRole("listitem", { name: "Rent" })).toContainText("78%");

  // Last month: nothing spent, and no form for past months.
  await page.getByRole("link", { name: "Previous month" }).click();
  await expect(text(page, "No expenses recorded.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add expense" })).toHaveCount(0);

  // Deleting the electricity bill turns the month back into a profit.
  await page.goto("/expenses");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete Electricity and water expense of ₹7,000" }).click();
  await expect(card(page, "Profit")).toContainText("₹5,000");
});

test("expenses and profit show in reports and the Excel file", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/reports");
  await expect(page.getByRole("region", { name: "Report totals" }).locator("div").filter({ has: page.getByText("Profit", { exact: true }) })).toContainText("₹5,000");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download Excel" }).click()]);
  const path = test.info().outputPath("report.xlsx");
  await download.saveAs(path);
  const xml = (await readFile(path)).toString("utf8");
  expect(xml).toContain("Expenses (₹)");
  expect(xml).toContain("<v>25000</v>");
  expect(xml).toContain("<v>5000</v>");
});

test("staff add expenses but only the owner deletes them; trainers have no access", async ({ page }) => {
  await inviteStaffAndTrainer(page, GYM);
  await joinGymAs(page, "Ravi Staff", GYM);
  await mainNav(page).getByRole("link", { name: "Expenses" }).click();
  await addExpense(page, { category: "Supplies", amount: "500", note: "Cleaning liquid" });
  await expect(page.getByRole("listitem", { name: "Supplies ₹500" })).toContainText("by Ravi Staff");
  await expect(page.getByRole("button", { name: /^Delete .* expense/ })).toHaveCount(0);

  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/expenses");
  await expect(page.getByRole("listitem", { name: "Supplies ₹500" })).toContainText("Cleaning liquid · by Ravi Staff");
  await expect(card(page, "Profit")).toContainText("₹4,500");

  await joinGymAs(page, "Kabir Trainer", GYM);
  await expect(mainNav(page).getByRole("link", { name: "Expenses" })).toHaveCount(0);
  await page.goto("/expenses");
  await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();

  await removeStaffAndTrainer(page, GYM);
});

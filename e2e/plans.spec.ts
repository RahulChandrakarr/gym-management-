import { expect, test } from "@playwright/test";
import { addMember, createGym, field, signInAs, text, visible } from "./helpers";

const todayIso = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

test("owner sets up plans, sells a membership, sees it expiring, renews it", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Plans Test Gym");

  // Plans
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Plans" }).click();
  await expect(text(page, "No plans yet")).toBeVisible();
  const addPlan = async (name: string, days: string, price: string) => {
    await field(page, "Plan name").fill(name);
    await field(page, "Duration (days)").fill(days);
    await field(page, "Price (₹)").fill(price);
    await page.getByRole("button", { name: "Add plan" }).click();
    await expect(text(page, "Plan added.")).toBeVisible();
    await expect(page.getByRole("heading", { name, level: 3 })).toBeVisible();
  };
  await addPlan("Monthly", "30", "1500");
  await addPlan("Weekly Trial", "7", "300");

  await field(page, "Plan name").fill("monthly");
  await field(page, "Price (₹)").fill("999");
  await page.getByRole("button", { name: "Add plan" }).click();
  await expect(text(page, "A plan with this name already exists")).toBeVisible();

  await page.getByRole("link", { name: "Edit Monthly" }).click();
  await expect(page.getByRole("heading", { name: "Edit plan" })).toBeVisible();
  await field(page, "Price (₹)").fill("1800");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(/\/plans$/);
  await expect(text(page, "₹1,800")).toBeVisible();

  // Sell a weekly trial with a discount.
  await addMember(page, { name: "Rohan Sharma", phone: "9876543210" });
  const memberUrl = page.url();
  await page.getByRole("link", { name: "Add membership" }).click();
  await page.getByRole("radio", { name: /Weekly Trial/ }).check();
  await expect(field(page, "End date")).toHaveValue(addDays(todayIso(), 6));
  await expect(field(page, "Price (₹)")).toHaveValue("300");
  await field(page, "Discount (₹)").fill("400");
  await page.getByRole("button", { name: "Save membership" }).click();
  await expect(text(page, "Discount can't be more than the price")).toBeVisible();
  await field(page, "Discount (₹)").fill("50");
  await expect(text(page, "₹250")).toBeVisible();
  await page.getByRole("button", { name: "Save membership" }).click();

  await expect(page).toHaveURL(memberUrl);
  await expect(text(page, "6 days left")).toBeVisible();
  await expect(text(page, "₹250").first()).toBeVisible();

  // Dashboard and member list show it.
  await page.goto("/dashboard");
  const expiring = visible(page.getByRole("link", { name: "Remind" }));
  await expect(expiring).toHaveAttribute("href", /wa\.me\/919876543210\?text=.*Weekly%20Trial/);
  await page.goto("/members");
  await expect(visible(page.getByRole("link", { name: /Rohan Sharma/ }))).toContainText("Ends in 6d");

  // Renewal starts the day after the current plan ends.
  await page.goto(memberUrl);
  await page.getByRole("link", { name: "Renew" }).click();
  await expect(page.getByRole("heading", { name: "Renew membership" })).toBeVisible();
  await expect(field(page, "Start date")).toHaveValue(addDays(todayIso(), 7));
  await page.getByRole("radio", { name: /Monthly/ }).check();
  await expect(field(page, "End date")).toHaveValue(addDays(todayIso(), 36));
  await expect(field(page, "Price (₹)")).toHaveValue("1800");
  await page.getByRole("button", { name: "Save membership" }).click();
  await expect(page).toHaveURL(memberUrl);
  await expect(text(page, "36 days left")).toBeVisible();
  await expect(page.getByText("History", { exact: true })).toBeVisible();

  // Archived plans aren't offered.
  await page.goto("/plans");
  await page.getByRole("button", { name: "Archive Weekly Trial" }).click();
  await expect(page.getByRole("button", { name: "Restore Weekly Trial" })).toBeVisible();
  await page.goto(`${memberUrl}/membership`);
  await expect(page.getByRole("radio", { name: /Monthly/ })).toBeVisible();
  await expect(page.getByRole("radio", { name: /Weekly Trial/ })).toHaveCount(0);
});

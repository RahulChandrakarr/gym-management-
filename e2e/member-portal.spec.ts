import { expect, test } from "@playwright/test";
import { addPlan, createGym, field, sellMembership, signInAs, text, pickGym, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

let memberUrl = "";

test("owner adds a member with their email, a plan, a payment and a visit", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Portal Gym");
  await addPlan(page, "Monthly", "30", "1000");

  await page.goto("/members/new");
  await field(page, "Full name").fill("Priya Member");
  await field(page, "Phone").fill("9300000001");
  await field(page, "Email").fill("Member@Tallyo.test");
  await field(page, "Height (cm)").fill("160");
  await field(page, "Weight (kg)").fill("55");
  await field(page, "Diet plan").fill("Oats and eggs for breakfast");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByRole("heading", { name: "Priya Member" })).toBeVisible();
  memberUrl = page.url();
  await expect(text(page, "Not yet: they can sign in with Member@Tallyo.test")).toBeVisible();

  await sellMembership(page, "Monthly", { pay: true });

  await page.goto("/attendance");
  const seat = page.getByRole("list", { name: "Seats" }).getByRole("button", { name: "Priya Member" });
  await seat.click();
  await expect(page.getByRole("list", { name: "Seats" })).toHaveAttribute("aria-busy", "false");
  await expect(seat).toHaveAttribute("aria-pressed", "true");
});

test("the member connects their account and sees their own gym life", async ({ page }) => {
  await signInAs(page, "Priya Member");
  await expect(page).toHaveURL(/\/gyms\/new/);
  await expect(text(page, "Your gym added you as a member")).toBeVisible();
  await page.getByRole("button", { name: "Open my Portal Gym membership" }).click();
  await expect(page).toHaveURL(/\/me$/);

  await expect(page.getByRole("heading", { name: "Hello, Priya" })).toBeVisible();
  await expect(text(page, "Today's quote")).toBeVisible();
  await expect(text(page, "Portal Gym")).toBeVisible();
  await expect(text(page, "29 days left")).toBeVisible();
  await expect(text(page, /visits this month/)).toContainText("1");
  await expect(page.getByRole("list", { name: /Visits in the last 28 days/ }).getByRole("listitem", { name: /visited$/ })).toHaveCount(1);
  await expect(page.getByRole("list", { name: "Payment history" })).toContainText("₹1,000");
  await expect(text(page, "Nothing due")).toBeVisible();
  await expect(text(page, "Oats and eggs for breakfast")).toBeVisible();
  await expect(text(page, "21.5 (Normal)")).toBeVisible();

  // Staff pages are not for members.
  for (const url of ["/dashboard", "/members", "/payments", memberUrl]) {
    await page.goto(url);
    await expect(page).toHaveURL(/\/me$/);
  }

  // Signing in again goes straight to the member page.
  await signInAs(page, "Priya Member");
  await expect(page).toHaveURL(/\/me$/);
});

test("owner's changes show up for the member", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, "Portal Gym");
  await page.goto(memberUrl);
  await expect(text(page, "Connected")).toBeVisible();

  await page.getByRole("link", { name: "Edit" }).click();
  await field(page, "Diet plan").fill("Paneer and dal for dinner");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(text(page, "Paneer and dal for dinner")).toBeVisible();

  // Renew without paying: the member sees the renewal and the dues.
  await sellMembership(page, "Monthly");

  await signInAs(page, "Priya Member");
  await expect(text(page, "Paneer and dal for dinner")).toBeVisible();
  await expect(text(page, "Oats and eggs for breakfast")).toHaveCount(0);
  await expect(text(page, "29 days left")).toBeVisible();
  await expect(text(page, `Renewed: your next Monthly plan starts on`)).toBeVisible();
  await expect(visible(page.getByText("Due", { exact: true })).locator("..")).toContainText("₹1,000");
  await expect(text(page, "Nothing due")).toHaveCount(0);
});

test("someone with no membership sees how to get connected", async ({ page }) => {
  await signInAs(page, "Asha Admin");
  await expect(text(page, "Your gym added you as a member")).toHaveCount(0);
  await page.goto("/me");
  await expect(text(page, /No gym membership is connected to admin@tallyo\.test/)).toBeVisible();
});

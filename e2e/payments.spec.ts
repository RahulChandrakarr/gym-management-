import { expect, test } from "@playwright/test";
import { addMember, createGym, field, signInAs, text, visible } from "./helpers";

test("owner collects a part payment, then the rest, prints a receipt and reverses a payment", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Payments Test Gym");

  await page.goto("/plans");
  await field(page, "Plan name").fill("Monthly");
  await field(page, "Duration (days)").fill("30");
  await field(page, "Price (₹)").fill("1500");
  await page.getByRole("button", { name: "Add plan" }).click();
  await expect(text(page, "Plan added.")).toBeVisible();

  await addMember(page, { name: "Meera Nair", phone: "9123456780" });
  const memberUrl = page.url();
  await page.getByRole("link", { name: "Add membership" }).click();
  await page.getByRole("radio", { name: /Monthly/ }).check();
  await page.getByRole("button", { name: "Save membership" }).click();
  await expect(page).toHaveURL(memberUrl);
  await expect(text(page, "₹1,500").first()).toBeVisible();

  // Part payment by UPI.
  await page.getByRole("link", { name: "Record payment" }).click();
  await expect(text(page, "Meera Nair owes ₹1,500.")).toBeVisible();
  await expect(field(page, "Amount received (₹)")).toHaveValue("1500");
  await field(page, "Amount received (₹)").fill("1000");
  await visible(page.getByText("UPI", { exact: true })).click();
  await field(page, "Note").fill("UPI ref 4411");
  await page.getByRole("button", { name: "Save payment" }).click();

  await expect(page.getByRole("heading", { name: "Receipt #1" })).toBeVisible();
  await expect(text(page, "₹1,000").first()).toBeVisible();
  await expect(text(page, "UPI ref 4411")).toBeVisible();
  await expect(text(page, "Vikram Owner")).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /wa\.me\/919123456780\?text=Receipt%20%231.*Balance%20due/);

  // Payments page: total and dues.
  await page.goto("/payments");
  await expect(page.getByRole("region", { name: "Totals" })).toContainText("₹1,000");
  await expect(text(page, "Dues pending (1)")).toBeVisible();
  await expect(text(page, "₹500 due")).toBeVisible();

  // Collect the rest in cash from the dues list.
  await page.getByRole("link", { name: "Collect" }).click();
  await expect(field(page, "Amount received (₹)")).toHaveValue("500");
  await page.getByRole("button", { name: "Save payment" }).click();
  await expect(page.getByRole("heading", { name: "Receipt #2" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Send on WhatsApp" })).toHaveAttribute("href", /Paid%20in%20full/);
  const cashReceipt = page.url();

  await page.goto(memberUrl);
  await expect(text(page, "Paid in full")).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByRole("region", { name: "Key numbers" })).toContainText("₹1,500");
  await expect(page.getByRole("region", { name: "Key numbers" })).toContainText("No dues");

  // Reverse the cash payment: dues come back, the receipt stays with a Reversed mark.
  await page.goto(cashReceipt);
  await page.getByRole("button", { name: "Reverse payment" }).click();
  await field(page, "Why is this payment being reversed?").fill("Entered twice");
  await page.getByRole("button", { name: "Confirm reversal" }).click();
  await expect(text(page, "Reversed").first()).toBeVisible();
  await expect(text(page, /Entered twice/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Reverse payment" })).toHaveCount(0);

  await page.goto(memberUrl);
  await expect(text(page, "₹500").first()).toBeVisible();
  await page.goto("/payments");
  await expect(page.getByRole("region", { name: "Totals" })).toContainText("₹1,000");
  await expect(text(page, "Dues pending (1)")).toBeVisible();
});

test("payments of one gym are not visible to another gym", async ({ page }) => {
  await signInAs(page, "Neha Owner");
  await createGym(page, "Other Gym");
  await page.goto("/payments");
  await expect(text(page, "Nobody owes anything.")).toBeVisible();
  await expect(page.getByText("Meera Nair")).toHaveCount(0);
});

import { expect, test } from "@playwright/test";
import { createGym, field, signInAs, text, pickGym, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

let memberUrl = "";

test("new gym owner sets up a gym and manages a member", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Iron Paradise");
  await expect(text(page, "Iron Paradise").first()).toBeVisible();
  await expect(text(page, "No members yet. Add your first member to get started.")).toBeVisible();

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Members" }).click();
  await expect(text(page, "No members yet")).toBeVisible();

  // Validation keeps what was typed.
  await page.getByRole("link", { name: "Add member" }).click();
  await field(page, "Full name").fill("Rohan Sharma");
  await field(page, "Phone").fill("12345");
  await field(page, "Height (cm)").fill("175");
  await field(page, "Weight (kg)").fill("82");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(text(page, "Enter a 10 to 15 digit phone number")).toBeVisible();
  await expect(field(page, "Full name")).toHaveValue("Rohan Sharma");

  await field(page, "Phone").fill("98765 43210");
  await page.getByRole("button", { name: "Add member" }).click();

  // Profile
  await expect(page.getByRole("heading", { name: "Rohan Sharma" })).toBeVisible();
  await expect(text(page, "26.8 · Overweight")).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /wa\.me\/919876543210/);
  memberUrl = page.url();

  // List and search
  await page.getByRole("link", { name: "← Members" }).click();
  await expect(page.getByRole("link", { name: /Rohan Sharma/ })).toBeVisible();
  await field(page, "Search members").fill("43210");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("link", { name: /Rohan Sharma/ })).toBeVisible();
  await field(page, "Search members").fill("nobody here");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(text(page, "No members match")).toBeVisible();

  // A second member with the same phone is refused.
  await page.goto("/members/new");
  await field(page, "Full name").fill("Duplicate Person");
  await field(page, "Phone").fill("9876543210");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(text(page, "Rohan Sharma already has this phone number")).toBeVisible();

  // Edit
  await page.goto(memberUrl);
  await page.getByRole("link", { name: "Edit" }).click();
  // The profile has its own Weight (kg) box (weight log), so wait for the edit page.
  await expect(page).toHaveURL(/\/edit$/);
  await field(page, "Weight (kg)").fill("75");
  await field(page, "Diet plan").fill("High protein breakfast");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(text(page, "24.5 · Normal")).toBeVisible();
  await expect(text(page, "High protein breakfast")).toBeVisible();

  // Dashboard reflects the new member.
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Dashboard" }).click();
  await expect(page.getByRole("region", { name: "Key numbers" }).getByText("1", { exact: true }).first()).toBeVisible();
  await expect(visible(page.getByRole("link", { name: /Rohan Sharma/ }))).toBeVisible();
  await page.goto(memberUrl);

  // Status and filters
  await page.getByRole("button", { name: "Mark inactive" }).click();
  await expect(page.getByRole("button", { name: "Mark active" })).toBeVisible();
  await page.goto("/members?status=INACTIVE");
  await expect(page.getByRole("link", { name: /Rohan Sharma/ })).toBeVisible();
  await page.goto("/members?status=ACTIVE");
  await expect(text(page, "No members match")).toBeVisible();
});

test("another gym owner cannot see the first gym's members", async ({ page }) => {
  await signInAs(page, "Neha Owner");
  await createGym(page, "Flex Studio");
  await page.goto("/members");
  await expect(text(page, "No members yet")).toBeVisible();
  await page.goto(memberUrl);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(page.getByText("Rohan Sharma")).toHaveCount(0);
});

test("owner removes a member", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, "Iron Paradise");
  await page.goto(memberUrl);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove member" }).click();
  await expect(page).toHaveURL(/\/members$/);
  await expect(text(page, "No members yet")).toBeVisible();
});

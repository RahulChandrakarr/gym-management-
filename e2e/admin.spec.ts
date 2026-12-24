import { expect, test } from "@playwright/test";
import { addMember, createGym, field, signInAs, text, pickGym } from "./helpers";

test.describe.configure({ mode: "serial" });

const row = (page: import("@playwright/test").Page, gym: string) => page.getByRole("row", { name: gym });

test("owners set up gyms that the platform admin can see", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Admin Check Gym");
  await addMember(page, { name: "Arun One", phone: "9400000001" });
  await addMember(page, { name: "Arun Two", phone: "9400000002" });

  await signInAs(page, "Neha Owner");
  await createGym(page, "Second Admin Gym");

  await signInAs(page, "Asha Admin");
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Platform overview" })).toBeVisible();
  await expect(row(page, "Admin Check Gym")).toContainText("Vikram Owner");
  await expect(row(page, "Admin Check Gym")).toContainText("owner@tallyo.test");
  await expect(row(page, "Admin Check Gym").getByRole("cell").nth(2)).toHaveText("2");
  await expect(row(page, "Second Admin Gym")).toContainText("Neha Owner");
  await expect(row(page, "Second Admin Gym").getByRole("cell").nth(2)).toHaveText("0");
  // Member names stay private to each gym.
  await expect(page.getByText("Arun One")).toHaveCount(0);

  await field(page, "Search gyms").fill("second");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(row(page, "Second Admin Gym")).toBeVisible();
  await expect(row(page, "Admin Check Gym")).toHaveCount(0);
});

test("a new member shows up in the admin totals", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, "Admin Check Gym");
  await addMember(page, { name: "Arun Three", phone: "9400000003" });

  await signInAs(page, "Asha Admin");
  await expect(row(page, "Admin Check Gym").getByRole("cell").nth(2)).toHaveText("3");
});

test("gym owners cannot open the admin page", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(text(page, "Platform overview")).toHaveCount(0);
});

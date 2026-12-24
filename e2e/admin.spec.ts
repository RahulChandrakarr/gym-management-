import { expect, test } from "@playwright/test";
import { addMember, createGym, field, signInAs, text, pickGym } from "./helpers";

test.describe.configure({ mode: "serial" });

const row = (page: import("@playwright/test").Page, gym: string) => page.getByRole("row", { name: gym });
// Columns: Gym, Owner, Plan, Users, Members, Active, Signed up, Last activity.
const MEMBERS = 4;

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
  const totals = page.getByRole("region", { name: "Platform totals" });
  for (const label of ["Gyms", "Accounts", "Members", "Collected by gyms"]) await expect(totals.getByText(label, { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "New gyms per month" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gyms by plan" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Gyms by plan" }).getByText("On trial")).toBeVisible();

  await page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Gyms" }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/admin\/gyms$/);
  await expect(page.getByRole("heading", { name: "Gyms", level: 1 })).toBeVisible();
  await expect(row(page, "Admin Check Gym")).toContainText("Vikram Owner");
  await expect(row(page, "Admin Check Gym")).toContainText("owner@tallyo.test");
  await expect(row(page, "Admin Check Gym").getByRole("cell").nth(MEMBERS)).toHaveText("2");
  await expect(row(page, "Second Admin Gym")).toContainText("Neha Owner");
  await expect(row(page, "Second Admin Gym")).toContainText("Trial");
  await expect(row(page, "Second Admin Gym").getByRole("cell").nth(3)).toHaveText("1");
  await expect(row(page, "Second Admin Gym").getByRole("cell").nth(MEMBERS)).toHaveText("0");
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
  await page.goto("/admin/gyms");
  await expect(row(page, "Admin Check Gym").getByRole("cell").nth(MEMBERS)).toHaveText("3");
});

test("gym owners cannot open the admin page", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(text(page, "Platform overview")).toHaveCount(0);
});

test.describe("admin on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("the admin sections are tabs under the header", async ({ page }) => {
    await signInAs(page, "Asha Admin");
    const tabs = page.getByRole("navigation", { name: "Admin" }).filter({ visible: true });
    await expect(tabs.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    await tabs.getByRole("link", { name: "Gyms" }).click();
    await expect(page).toHaveURL(/\/admin\/gyms$/);
    await expect(tabs.getByRole("link", { name: "Gyms" })).toHaveAttribute("aria-current", "page");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
});

import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { expect, test, type Page } from "@playwright/test";
import { addMember, field, hydrated, pickGym, signInAs, text, visible } from "./helpers";

// The platform admin creates, edits, re-plans and deletes gyms; the owner sees each change.
// Owner: Neha (owner2@tallyo.test). The plan-gating spec later removes all of her gyms.
test.describe.configure({ mode: "serial" });

// "Invite Only Gym" has no test-account owner, so the global clean-up does not remove it.
test.beforeAll(async () => {
  const sql = neon(process.env.DATABASE_URL!);
  await sql`delete from "Gym" where name in ('Invite Only Gym', 'HQ Created Gym', 'HQ Renamed Gym')`;
});

const GYM = "HQ Created Gym";
const RENAMED = "HQ Renamed Gym";
const select = (page: Page, label: string) => visible(page.getByLabel(label, { exact: true }));

async function openGym(page: Page, name: string) {
  await page.goto("/admin/gyms");
  await page.getByRole("link", { name, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

test("the admin creates a gym for a known owner and for a new email", async ({ page }) => {
  await signInAs(page, "Asha Admin");
  await page.goto("/admin/gyms");
  await page.getByRole("link", { name: "New gym" }).click();
  await hydrated(field(page, "Gym name"));
  await field(page, "Gym name").fill(GYM);
  await field(page, "Address").fill("Baner, Pune");
  await field(page, "Owner email").fill("owner2@tallyo.test");
  await select(page, "Plan").selectOption("PRO");
  await page.getByRole("button", { name: "Create gym" }).click();
  await expect(page.getByRole("heading", { level: 1, name: GYM })).toBeVisible();
  await expect(page.getByRole("region", { name: "Gym totals" })).toContainText("Users1");
  await expect(page.getByRole("region", { name: "Team (1)" })).toContainText("owner2@tallyo.test");

  // An email nobody has signed in with yet gets an owner invitation.
  await page.goto("/admin/gyms/new");
  await hydrated(field(page, "Gym name"));
  await field(page, "Gym name").fill("Invite Only Gym");
  await field(page, "Owner email").fill("new.owner@tallyo.test");
  await page.getByRole("button", { name: "Create gym" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Invite Only Gym" })).toBeVisible();
  await expect(text(page, "Invited as Owner")).toBeVisible();
  await expect(page.getByText("Trial", { exact: true }).first()).toBeVisible();

  // Validation.
  await page.goto("/admin/gyms/new");
  await hydrated(field(page, "Gym name"));
  await field(page, "Gym name").fill("No Owner Gym");
  await field(page, "Owner email").fill("not-an-email");
  await field(page, "Owner email").evaluate((el: HTMLInputElement) => (el.type = "text"));
  await page.getByRole("button", { name: "Create gym" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Enter the owner's email address." })).toBeVisible();

  // The owner has the gym, on Pro with no trial.
  await signInAs(page, "Neha Owner");
  await pickGym(page, GYM);
  await page.goto("/plan");
  await expect(page.getByRole("region", { name: "Current plan" })).toContainText("Pro");
  await expect(page.getByRole("region", { name: "Current plan" })).not.toContainText("Free trial");
  await addMember(page, { name: "Hari Prasad", phone: "9500000001" });
});

test("the admin renames the gym, sees its members and changes its plan", async ({ page }) => {
  await signInAs(page, "Asha Admin");
  await openGym(page, GYM);
  await expect(page.getByRole("row", { name: "Hari Prasad" })).toContainText("9500000001");
  await field(page, "Search members").fill("nobody");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(text(page, "No members match.")).toBeVisible();

  await hydrated(field(page, "Gym name"));
  await field(page, "Gym name").fill(RENAMED);
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();

  // Move to Free: the owner loses Pro pages.
  await select(page, "Plan").selectOption("FREE");
  await select(page, "Billing").selectOption("");
  await page.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Plan saved: Free." })).toBeVisible();

  await signInAs(page, "Neha Owner");
  await pickGym(page, RENAMED);
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: "Reports and Excel export is on the Pro plan" })).toBeVisible();

  // A paid plan needs a billing period; then Pro is back.
  await signInAs(page, "Asha Admin");
  await openGym(page, RENAMED);
  await select(page, "Plan").selectOption("PRO");
  await select(page, "Billing").selectOption("");
  await page.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Choose monthly or yearly billing for a paid plan." })).toBeVisible();
  await select(page, "Billing").selectOption("YEARLY");
  await page.getByRole("button", { name: "Save plan" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Plan saved: Pro, billed yearly." })).toBeVisible();

  await signInAs(page, "Neha Owner");
  await pickGym(page, RENAMED);
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: "Reports", level: 1 })).toBeVisible();
  await page.goto("/plan");
  await expect(page.getByRole("region", { name: "Current plan" })).toContainText("Paid yearly");
});

test("the admin deletes a gym after typing its name; owners cannot open admin pages", async ({ page }) => {
  await signInAs(page, "Neha Owner");
  await page.goto("/admin/gyms/new");
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create gym" })).toHaveCount(0);

  await signInAs(page, "Asha Admin");
  for (const name of [RENAMED, "Invite Only Gym"]) {
    await openGym(page, name);
    await field(page, "Type the gym name to confirm").fill("wrong");
    await page.getByRole("button", { name: "Delete gym" }).click();
    await expect(page.getByRole("alert").filter({ hasText: `Type ${name} to confirm.` })).toBeVisible();
    await field(page, "Type the gym name to confirm").fill(name);
    await page.getByRole("button", { name: "Delete gym" }).click();
    await expect(page).toHaveURL(/\/admin\/gyms$/);
    await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
  }

  await signInAs(page, "Neha Owner");
  await page.goto("/dashboard");
  await expect(page.getByRole("option", { name: RENAMED })).toHaveCount(0);
});

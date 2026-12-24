import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { expect, test, type Page } from "@playwright/test";
import { createGym, field, hydrated, pickGym, signInAs, text, visible } from "./helpers";

// Tallyo plans: a new gym gets 14 days of Pro, then falls back to Free.
// Ending the trial is done in the database (what time would do); everything else goes through the app.
// Uses the second owner (Neha), whom no later spec uses, so ending her trials affects no other test.

const sql = neon(process.env.DATABASE_URL!);
const GYM = "Free Plan Gym";

async function endTrialsFor(userId: string) {
  await sql`update "Gym" set "trialEndsAt" = now() - interval '1 day', "tierId" = 'FREE' where id in (select "gymId" from "GymUser" where "userId" = ${userId} and role = 'OWNER')`;
}

async function gymId(name: string) {
  const rows = await sql`select g.id from "Gym" g join "GymUser" u on u."gymId" = g.id where g.name = ${name} and u."userId" = 'dev-owner-2' limit 1`;
  return rows[0].id as string;
}

async function sidebarLink(page: Page, name: RegExp) {
  return page.getByRole("navigation", { name: "Main" }).getByRole("link", { name }).first();
}

test("a gym on Free sees Pro features locked, limits enforced, and staff are kept out", async ({ page }) => {
  test.setTimeout(240_000);

  // While the trial runs everything is open: invite Ravi as staff.
  await signInAs(page, "Neha Owner");
  await createGym(page, GYM);
  await page.goto("/plan");
  await expect(text(page, /Free trial: 14 days left/)).toBeVisible();
  await page.goto("/team");
  await hydrated(field(page, "Email"));
  await field(page, "Email").fill("staff@tallyo.test");
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(text(page, /Invitation saved/)).toBeVisible();
  await signInAs(page, "Ravi Staff");
  await visible(page.getByRole("button", { name: `Join ${GYM}` })).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  // The trial ends.
  await endTrialsFor("dev-owner-2");

  // Owner: Pro pages show the lock, Free pages still work.
  await signInAs(page, "Neha Owner");
  await pickGym(page, GYM);
  await expect(visible(await sidebarLink(page, /^Reports/))).toContainText("Pro");
  await expect(visible(await sidebarLink(page, /^Follow-ups/))).not.toContainText("Pro");
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: "Reports and Excel export is on the Pro plan" })).toBeVisible();
  await page.getByRole("link", { name: "See plans" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await expect(page.getByRole("region", { name: "Current plan" })).toContainText("Free");
  await expect(page.getByRole("region", { name: "Current plan" })).toContainText("of 50");
  await expect(page.getByRole("listitem", { name: "Free plan" }).getByText("Your plan")).toBeVisible();
  await expect(page.getByRole("listitem", { name: "Pro plan" }).getByRole("link", { name: "Upgrade to Pro" })).toBeVisible();

  for (const [path, heading] of [
    ["/leads", "Leads is on the Pro plan"],
    ["/expenses", "Expenses and profit is on the Pro plan"],
    ["/members/import", "Member import is on the Pro plan"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
  expect((await page.request.get("/reports/export")).status()).toBe(403);
  expect((await page.request.get("/members/import/template")).status()).toBe(403);
  await page.goto("/follow-ups");
  await expect(page.getByRole("heading", { name: "Follow-ups", level: 1 })).toBeVisible();
  await page.goto("/members");
  await expect(page.getByRole("link", { name: "Add member" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Import", exact: true })).toHaveCount(0);

  // Team: Ravi is still listed and can be removed, but no one new can be invited.
  await page.goto("/team");
  await expect(text(page, /Staff and trainer accounts are on the Pro plan/)).toBeVisible();
  await expect(field(page, "Email")).toHaveCount(0);

  // Staff on a Free gym cannot get in.
  await signInAs(page, "Ravi Staff");
  await expect(page).toHaveURL(/\/(team-locked|dashboard)$/);
  if (page.url().endsWith("/dashboard")) {
    // Ravi is on another gym from an earlier spec; this gym is not offered to him.
    await expect(page.getByRole("option", { name: GYM })).toHaveCount(0);
  } else {
    await expect(page.getByRole("heading", { name: "Your gym's plan doesn't include staff accounts" })).toBeVisible();
  }

  // Member limit: fill the gym to 50 members, then the 51st is refused.
  const id = await gymId(GYM);
  await sql`insert into "Member" (id, "gymId", "fullName", "joinedOn", "updatedAt") select gen_random_uuid(), ${id}, 'Filler ' || n, current_date, now() from generate_series(1, 50) as n`;
  await signInAs(page, "Neha Owner");
  await pickGym(page, GYM);
  await page.goto("/members/new");
  await hydrated(field(page, "Full name"));
  await field(page, "Full name").fill("Member Fifty One");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(text(page, "Your plan allows up to 50 members. Upgrade to add more.")).toBeVisible();

  // Branch limit: Free allows one gym.
  await page.goto("/gyms/new");
  await hydrated(field(page, "Gym name"));
  await field(page, "Gym name").fill("Second Branch");
  await page.getByRole("button", { name: "Create gym" }).click();
  await expect(text(page, /Your plan allows 1 branch\. Upgrade to add another gym\./)).toBeVisible();

  // The owner removes Ravi (allowed on Free), then the gym is cleaned up.
  await page.goto("/team");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove Ravi Staff" }).click();
  await expect(text(page, "People (1)")).toBeVisible();
  await sql`delete from "Gym" where id in (select "gymId" from "GymUser" where "userId" = 'dev-owner-2')`;
});

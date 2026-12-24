import { expect, test, type Page } from "@playwright/test";
import { addDays, addPlan, createGym, field, inviteStaffAndTrainer, joinGymAs, pickGym, removeStaffAndTrainer, sellMembership, signInAs, text, todayIso, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

const GYM = "Freeze Gym";
let memberUrl = "";
const longDate = (iso: string) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const weights = (page: Page) => page.getByRole("list", { name: "Weight entries" });

async function logWeight(page: Page, kg: string, day?: string, note?: string) {
  await field(page, "Weight (kg)").fill(kg);
  if (day) await field(page, "Date").fill(day);
  if (note) await field(page, "Note").fill(note);
  await page.getByRole("button", { name: "Log weight" }).click();
}

test("owner logs weight over time and sees the trend", async ({ page }) => {
  const today = todayIso();
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  await addPlan(page, "Monthly", "30", "1000");
  await page.goto("/members/new");
  await field(page, "Full name").fill("Farah Freeze");
  await field(page, "Phone").fill("9900000001");
  await field(page, "Email").fill("member@tallyo.test");
  await field(page, "Joining date").fill(addDays(today, -20));
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByRole("heading", { name: "Farah Freeze" })).toBeVisible();
  memberUrl = page.url();
  // No payment, so the member can be removed at the end (this keeps the dev member account free for other specs).
  await sellMembership(page, "Monthly", { start: addDays(today, -10) });
  await expect(text(page, "19 days left")).toBeVisible();

  await expect(text(page, "No weight logged yet. Log it every week or two to see the trend.")).toBeVisible();
  await logWeight(page, "5");
  await expect(text(page, "Enter a weight from 20 to 300 kg")).toBeVisible();
  await logWeight(page, "72", addDays(today, -14), "Start");
  await expect(weights(page)).toContainText("72 kg");
  await logWeight(page, "70.5");
  await expect(weights(page).getByRole("listitem")).toHaveCount(2);
  await expect(weights(page).getByRole("listitem").first()).toContainText("70.5 kg");
  await expect(weights(page).getByRole("listitem").first()).toContainText("by Vikram Owner");
  await expect(text(page, `-1.5 kg since ${longDate(addDays(today, -14))}`)).toBeVisible();
  await expect(page.getByRole("button", { name: `${longDate(addDays(today, -14))}: 72 kg` })).toBeVisible();
  // The latest entry becomes the current weight used for BMI.
  await expect(page.locator("dl").filter({ hasText: "BMI" })).toContainText("70.5 kg");

  // Not visited since joining 20 days ago: on the follow-up list for now.
  await page.goto("/follow-ups");
  await expect(page.getByRole("region", { name: /Not visiting/ })).toContainText("Farah Freeze");
});

test("owner freezes the plan; renewals wait, follow-ups skip them, and the member sees it on hold", async ({ page }) => {
  const today = todayIso();
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto(memberUrl);
  await page.getByText("Freeze plan", { exact: true }).click();
  await field(page, "Frozen from").fill(addDays(today, -4));
  await field(page, "Reason").fill("Travelling");
  await page.getByRole("button", { name: "Freeze", exact: true }).click();
  await expect(text(page, /Frozen since .* · 4 days so far/)).toBeVisible();
  await expect(page.locator("dl").filter({ hasText: "Reason" })).toContainText("Travelling");
  await expect(page.getByRole("link", { name: "Renew" })).toHaveCount(0);

  await page.goto(`${memberUrl}/membership`);
  await page.getByRole("radio", { name: /Monthly/ }).check();
  await page.getByRole("button", { name: "Save membership" }).click();
  await expect(text(page, "This member's plan is frozen. Resume it before adding a new plan.")).toBeVisible();

  await page.goto("/follow-ups");
  await expect(page.getByRole("region", { name: /Not visiting/ })).not.toContainText("Farah Freeze");

  // Member side: connects their account, sees the hold and logs their own weight.
  await signInAs(page, "Priya Member");
  await page.getByRole("button", { name: `Open my ${GYM} membership` }).click();
  await expect(page).toHaveURL(/\/me$/);
  await expect(text(page, `On hold since ${longDate(addDays(today, -4))}`)).toBeVisible();
  await expect(text(page, "Your plan is on hold. The days you miss are added back when the gym resumes it.")).toBeVisible();
  await expect(text(page, "-1.5 kg since")).toBeVisible();
  await logWeight(page, "70");
  await expect(text(page, /-2 kg since/)).toBeVisible();
});

test("owner resumes: the plan gets the frozen days back and the member's weight entry shows up", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto(memberUrl);
  await expect(weights(page).getByRole("listitem").first()).toContainText("70 kg");
  await expect(weights(page).getByRole("listitem").first()).toContainText("by Farah Freeze");

  await page.getByRole("button", { name: "Resume plan" }).click();
  await expect(text(page, "23 days left")).toBeVisible();
  await expect(page.getByRole("list", { name: "Freeze history" })).toContainText("4 days added · Travelling");
  await expect(page.getByRole("link", { name: "Renew" })).toBeVisible();
  await page.goto("/follow-ups");
  await expect(page.getByRole("region", { name: /Not visiting/ })).toContainText("Farah Freeze");

  await signInAs(page, "Priya Member");
  await expect(page).toHaveURL(/\/me$/);
  await expect(text(page, "23 days left")).toBeVisible();

  // Deleting a weight entry moves the current weight back to the previous one.
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto(memberUrl);
  page.once("dialog", (d) => d.accept());
  await weights(page).getByRole("button", { name: /^Delete weight 70 kg/ }).click();
  await expect(weights(page).getByRole("listitem")).toHaveCount(2);
  await expect(page.locator("dl").filter({ hasText: "BMI" })).toContainText("70.5 kg");
});

test("staff can freeze; trainers log weight but cannot freeze", async ({ page }) => {
  await inviteStaffAndTrainer(page, GYM);
  await joinGymAs(page, "Ravi Staff", GYM);
  await page.goto(memberUrl);
  await expect(page.getByText("Freeze plan", { exact: true })).toBeVisible();

  await joinGymAs(page, "Kabir Trainer", GYM);
  await page.goto(memberUrl);
  await expect(page.getByText("Freeze plan", { exact: true })).toHaveCount(0);
  await logWeight(page, "70.2", undefined, "Trainer check-in");
  await expect(weights(page).getByRole("listitem").first()).toContainText("by Kabir Trainer");

  await removeStaffAndTrainer(page, GYM);
});

test("clean up: removing the member frees the dev member account for the member-portal spec", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto(memberUrl);
  page.once("dialog", (d) => d.accept());
  await visible(page.getByRole("button", { name: "Remove member" })).click();
  await expect(page).toHaveURL(/\/members$/);
});

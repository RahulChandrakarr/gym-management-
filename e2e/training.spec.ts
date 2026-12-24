import { expect, test } from "@playwright/test";
import { addDays, createGym, field, signInAs, text, todayIso, pickGym, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

let memberUrl = "";
const log = (page: import("@playwright/test").Page) => visible(page.getByRole("list", { name: "Training log" }));

test("owner logs a session and invites a trainer", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Train Gym");
  await page.goto("/members/new");
  await field(page, "Full name").fill("Priya Member");
  await field(page, "Email").fill("member@tallyo.test");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByRole("heading", { name: "Priya Member" })).toBeVisible();
  memberUrl = page.url();

  // The server checks the numbers (the browser already stops future dates).
  await expect(field(page, "Session date")).toHaveAttribute("max", todayIso());
  await field(page, "Minutes").fill("0");
  await page.getByRole("button", { name: "Log session" }).click();
  await expect(text(page, "Enter minutes between 1 and 600")).toBeVisible();

  await field(page, "Training type").selectOption({ label: "Chest" });
  await field(page, "Minutes").fill("45");
  await field(page, "Session notes").fill("Bench press 3x10");
  await page.getByRole("button", { name: "Log session" }).click();
  await expect(text(page, "Session logged.")).toBeVisible();
  await expect(log(page)).toContainText("Chest");
  await expect(log(page)).toContainText("45 min");
  await expect(log(page)).toContainText("by you");

  await page.goto("/team");
  await field(page, "Email").fill("trainer@tallyo.test");
  await visible(page.getByRole("radio", { name: /^Trainer/ })).check();
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(text(page, /Invitation saved/)).toBeVisible();
});

test("trainer logs yesterday's leg day for the member", async ({ page }) => {
  await signInAs(page, "Kabir Trainer");
  await page.getByRole("button", { name: "Join Train Gym" }).click();
  await expect(text(page, "Train Gym · Trainer")).toBeVisible();
  await page.goto(memberUrl);
  await expect(log(page)).toContainText("by Vikram Owner");
  await field(page, "Training type").selectOption({ label: "Legs" });
  await field(page, "Session date").fill(addDays(todayIso(), -1));
  await field(page, "Minutes").fill("60");
  await field(page, "Session notes").fill("Squats 5x5");
  await page.getByRole("button", { name: "Log session" }).click();
  await expect(log(page)).toContainText("Squats 5x5");
});

test("the member sees both sessions and logs their own workout", async ({ page }) => {
  await signInAs(page, "Priya Member");
  if (!/\/me$/.test(page.url())) await page.goto("/me");
  await page.getByRole("button", { name: "Open my Train Gym membership" }).click();
  await expect(page).toHaveURL(/\/me$/);
  await expect(text(page, "Train Gym")).toBeVisible();

  await expect(log(page)).toContainText("Chest");
  await expect(log(page)).toContainText("by Vikram Owner");
  await expect(log(page)).toContainText("Squats 5x5");
  await expect(log(page)).toContainText("by Kabir Trainer");

  await field(page, "Training type").selectOption({ label: "Cardio" });
  await field(page, "Minutes").fill("30");
  await field(page, "Session notes").fill("Treadmill run");
  await page.getByRole("button", { name: "Log session" }).click();
  await expect(text(page, "Session logged.")).toBeVisible();
  await expect(log(page)).toContainText("Treadmill run");
  await expect(log(page)).toContainText("by you");
  await expect(log(page).getByRole("listitem")).toHaveCount(3);
});

test("owner sees the member's own workout and removes a session; the member sees the change", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, "Train Gym");
  await page.goto(memberUrl);
  await expect(log(page)).toContainText("Treadmill run");
  await expect(log(page)).toContainText("by Priya Member");
  await expect(log(page).getByRole("listitem")).toHaveCount(3);

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: /^Delete Legs on/ }).click();
  await expect(log(page).getByRole("listitem")).toHaveCount(2);
  await expect(log(page)).not.toContainText("Squats 5x5");

  await signInAs(page, "Priya Member");
  await expect(page).toHaveURL(/\/me$/);
  await expect(log(page).getByRole("listitem")).toHaveCount(2);
  await expect(log(page)).not.toContainText("Squats 5x5");
});

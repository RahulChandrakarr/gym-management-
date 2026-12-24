import { expect, test } from "@playwright/test";
import { addMember, addPlan, createGym, field, sellMembership, signInAs, text, pickGym, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

let memberUrl = "";
let receiptUrl = "";

const mainNav = (page: import("@playwright/test").Page) => visible(page.getByRole("navigation", { name: "Main" }));
const seat = (page: import("@playwright/test").Page, name: string) => page.getByRole("list", { name: "Seats" }).getByRole("button", { name });

test("owner invites a staff member and a trainer by email", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Team Gym");
  await addPlan(page, "Monthly", "30", "1000");
  await addMember(page, { name: "Sunil Team", phone: "9200000001" });
  await sellMembership(page, "Monthly");
  memberUrl = page.url();

  await mainNav(page).getByRole("link", { name: "Team" }).click();
  await expect(page.getByRole("heading", { name: "Team", level: 1 })).toBeVisible();
  await expect(text(page, "People (1)")).toBeVisible();
  await expect(text(page, "Vikram Owner")).toBeVisible();

  // Passes the browser's email check but not ours.
  await field(page, "Email").fill("a@b");
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(text(page, "Enter a valid email address.")).toBeVisible();

  await field(page, "Email").fill("Staff@Tallyo.test");
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(text(page, /Invitation saved\. When staff@tallyo\.test signs in/)).toBeVisible();

  await field(page, "Email").fill("trainer@tallyo.test");
  await visible(page.getByRole("radio", { name: /^Trainer/ })).check();
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(text(page, /Invitation saved\. When trainer@tallyo\.test/)).toBeVisible();

  await field(page, "Email").fill("staff@tallyo.test");
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(text(page, "This email already has an invitation.")).toBeVisible();

  await expect(text(page, "Pending invitations (2)")).toBeVisible();
  await expect(text(page, /^Trainer · invited/)).toBeVisible();
});

test("staff joins and runs the front desk; owner-only controls stay hidden", async ({ page }) => {
  await signInAs(page, "Ravi Staff");
  await expect(page).toHaveURL(/\/gyms\/new/);
  await expect(text(page, "You've been invited")).toBeVisible();
  await expect(text(page, /Team Gym\s*invited you as Staff/)).toBeVisible();
  await page.getByRole("button", { name: "Join Team Gym" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(text(page, "Team Gym · Staff")).toBeVisible();

  await expect(mainNav(page).getByRole("link", { name: "Payments" })).toBeVisible();
  await expect(mainNav(page).getByRole("link", { name: "Follow-ups" })).toBeVisible();
  await expect(mainNav(page).getByRole("link", { name: "Team" })).toHaveCount(0);

  // Collect the dues; reversing stays with the owner.
  await page.goto(memberUrl);
  await expect(page.getByRole("heading", { name: "Sunil Team" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove member" })).toHaveCount(0);
  await page.getByRole("link", { name: "Record payment" }).click();
  await page.getByRole("button", { name: "Save payment" }).click();
  await expect(page.getByRole("heading", { name: /Receipt #1/ })).toBeVisible();
  await expect(text(page, "Ravi Staff")).toBeVisible();
  await expect(page.getByRole("button", { name: "Reverse payment" })).toHaveCount(0);
  receiptUrl = page.url();

  await page.goto("/team");
  await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();

  // Mark Sunil present for today.
  await page.goto("/attendance");
  await seat(page, "Sunil Team").click();
  await expect(page.getByRole("list", { name: "Seats" })).toHaveAttribute("aria-busy", "false");
  await expect(seat(page, "Sunil Team")).toHaveAttribute("aria-pressed", "true");
});

test("trainer joins: members and attendance, but no money", async ({ page }) => {
  await signInAs(page, "Kabir Trainer");
  await page.getByRole("button", { name: "Join Team Gym" }).click();
  await expect(text(page, "Team Gym · Trainer")).toBeVisible();

  // What staff marked shows up for the trainer.
  const numbers = page.getByRole("region", { name: "Key numbers" });
  await expect(numbers).toContainText("Check-ins today1");
  await expect(numbers).not.toContainText("Collected this month");
  await expect(page.getByRole("link", { name: "Add member" })).toHaveCount(0);

  await expect(mainNav(page).getByRole("link", { name: "Members" })).toBeVisible();
  await expect(mainNav(page).getByRole("link", { name: "Payments" })).toHaveCount(0);
  await expect(mainNav(page).getByRole("link", { name: "Follow-ups" })).toHaveCount(0);

  for (const url of ["/payments", "/follow-ups", receiptUrl]) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();
  }

  await page.goto(memberUrl);
  await expect(page.getByRole("heading", { name: "Sunil Team" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Payments" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Edit" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Record payment" })).toHaveCount(0);

  await page.goto("/members/new");
  await expect(text(page, "You don't have permission to add members.")).toBeVisible();

  // Trainers can take attendance.
  await page.goto("/attendance");
  await expect(seat(page, "Sunil Team")).toHaveAttribute("aria-pressed", "true");
  await seat(page, "Sunil Team").click();
  await expect(seat(page, "Sunil Team")).toHaveAttribute("aria-pressed", "false");
  await seat(page, "Sunil Team").click();
  await expect(page.getByRole("list", { name: "Seats" })).toHaveAttribute("aria-busy", "false");
  await expect(seat(page, "Sunil Team")).toHaveAttribute("aria-pressed", "true");
});

test("owner sees the team's work, changes a role and removes access", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, "Team Gym");
  await expect(page.getByRole("region", { name: "Key numbers" })).toContainText("₹1,000");

  await page.goto("/team");
  await expect(text(page, "People (3)")).toBeVisible();
  await expect(text(page, "Pending invitations (0)")).toBeVisible();

  await field(page, "Role for Kabir Trainer").selectOption("STAFF");
  await page.getByRole("button", { name: "Save role for Kabir Trainer" }).click();
  await expect(async () => {
    await page.reload();
    await expect(field(page, "Role for Kabir Trainer")).toHaveValue("STAFF", { timeout: 3000 });
  }).toPass({ timeout: 30000 });

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove Ravi Staff" }).click();
  await expect(text(page, "People (2)")).toBeVisible();
});

test("role changes and removals reach the team straight away", async ({ page }) => {
  await signInAs(page, "Kabir Trainer");
  await expect(text(page, "Team Gym · Staff")).toBeVisible();
  await expect(mainNav(page).getByRole("link", { name: "Payments" })).toBeVisible();
  await page.goto("/payments");
  await expect(page.getByRole("heading", { name: "Payments" })).toBeVisible();

  await signInAs(page, "Ravi Staff");
  await expect(page).toHaveURL(/\/gyms\/new/);
  await expect(text(page, "You've been invited")).toHaveCount(0);
  await page.goto(memberUrl);
  await expect(page).toHaveURL(/\/gyms\/new/);
});

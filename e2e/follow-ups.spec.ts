import { expect, test } from "@playwright/test";
import { addDays, addMember, addPlan, createGym, sellMembership, signInAs, text, todayIso, visible } from "./helpers";

test("follow-up list groups expiring, expired, dues and absent members, and remembers who was contacted", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Follow Up Gym");
  await addPlan(page, "Weekly", "7", "300");
  await addPlan(page, "Monthly", "30", "1000");
  const today = todayIso();

  await addMember(page, { name: "Asha Expiring", phone: "9000000001" });
  await sellMembership(page, "Weekly", { pay: true });

  await addMember(page, { name: "Bala Expired", phone: "9000000002", joinedOn: addDays(today, -45) });
  await sellMembership(page, "Monthly", { start: addDays(today, -40), pay: true });

  await addMember(page, { name: "Chirag Dues", phone: "9000000003" });
  await sellMembership(page, "Monthly");

  await addMember(page, { name: "Divya Absent", phone: "9000000004", joinedOn: addDays(today, -20) });
  await sellMembership(page, "Monthly", { start: addDays(today, -15), pay: true });

  await page.goto("/dashboard");
  await page.getByRole("link", { name: "All follow-ups" }).click();
  await expect(page.getByRole("heading", { name: "Follow-ups", level: 1 })).toBeVisible();

  const section = (name: RegExp) => page.getByRole("region", { name });
  await expect(section(/Expiring in 7 days \(1\)/)).toContainText("Asha Expiring");
  await expect(section(/Expiring in 7 days/)).toContainText("Weekly ends in 6 days");
  await expect(section(/^Expired \(1\)/)).toContainText("Bala Expired");
  await expect(section(/Dues pending \(1\)/)).toContainText("Chirag Dues");
  await expect(section(/Dues pending/)).toContainText("₹1,000 pending");
  await expect(section(/Not visiting/)).toContainText("Divya Absent");
  await expect(section(/Not visiting/)).toContainText("No visits since joining 20 days ago");
  await expect(section(/Not visiting/)).not.toContainText("Asha Expiring");

  // Ready messages
  await expect(page.getByRole("link", { name: "Remind Bala Expired on WhatsApp" })).toHaveAttribute("href", /wa\.me\/919000000002\?text=Hi%20Bala.*ended.*We%20miss%20you/);
  await expect(page.getByRole("link", { name: "Remind Chirag Dues on WhatsApp" })).toHaveAttribute("href", /%E2%82%B91%2C000%20is%20pending/);
  await expect(page.getByRole("link", { name: "Remind Divya Absent on WhatsApp" })).toHaveAttribute("href", /haven't%20seen%20you.*20%20days/);

  // Mark done: stays done after a reload.
  await page.getByRole("button", { name: "Mark Chirag Dues as contacted" }).click();
  await expect(section(/Dues pending/)).toContainText("Contacted today");
  await page.reload();
  await expect(section(/Dues pending/)).toContainText("Contacted today");
  await expect(page.getByRole("link", { name: "Remind Chirag Dues on WhatsApp" })).toHaveCount(0);

  // Paying clears the dues entry.
  await page.goto("/payments");
  await visible(page.getByRole("link", { name: "Collect" })).first().click();
  await page.getByRole("button", { name: "Save payment" }).click();
  await expect(page.getByRole("heading", { name: /Receipt #/ })).toBeVisible();
  await page.goto("/follow-ups");
  await expect(section(/Dues pending \(0\)/)).toContainText("Nobody owes anything.");
});

test("phone menu shows the sections that don't fit in the bottom bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signInAs(page, "Vikram Owner");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "More" }).click();
  await expect(page.getByRole("heading", { name: "More" })).toBeVisible();
  await expect(visible(page.getByRole("link", { name: "Plans" }))).toBeVisible();
  await expect(visible(page.getByRole("link", { name: "Trainers" }))).toBeVisible();
  await expect(visible(page.getByRole("link", { name: "Follow-ups" }))).toBeVisible();
  await expect(text(page, "Account")).toBeVisible();
});

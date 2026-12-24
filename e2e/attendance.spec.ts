import { expect, test } from "@playwright/test";
import { addDays, addMember, addPlan, createGym, field, sellMembership, signInAs, text, todayIso, visible } from "./helpers";

test("front desk taps seats to mark present or absent; dashboard, profile and follow-ups follow", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Seat Map Gym");
  await addPlan(page, "Monthly", "30", "1000");
  const today = todayIso();

  await addMember(page, { name: "Anil Kumar", phone: "9100000001", joinedOn: addDays(today, -20) });
  await sellMembership(page, "Monthly", { start: addDays(today, -15), pay: true });
  const anilUrl = page.url();
  await addMember(page, { name: "Bhavna Rao", phone: "9100000002" });
  await sellMembership(page, "Monthly", { pay: true });
  await addMember(page, { name: "Chetan Das", phone: "9100000003" });
  await sellMembership(page, "Monthly", { pay: true });

  // Anil hasn't come in for 20 days: he is on the follow-up list.
  await page.goto("/follow-ups");
  await expect(page.getByRole("region", { name: /Not visiting/ })).toContainText("Anil Kumar");

  await page.goto("/dashboard");
  await page.getByRole("link", { name: "Mark attendance" }).click();
  await expect(page.getByRole("heading", { name: "Attendance" })).toBeVisible();
  const counts = page.getByRole("region", { name: "Attendance counts" });
  await expect(counts).toContainText("Present0");
  await expect(counts).toContainText("Expected3");

  const saved = () => expect(page.getByRole("list", { name: "Seats" })).toHaveAttribute("aria-busy", "false");
  const seat = (name: string) => page.getByRole("list", { name: "Seats" }).getByRole("button", { name });
  await seat("Anil Kumar").click();
  await seat("Chetan Das").click();
  await expect(seat("Anil Kumar")).toHaveAttribute("aria-pressed", "true");
  await expect(counts).toContainText("Present2");
  await expect(counts).toContainText("Absent1");

  // Tap again: Chetan is absent after all.
  await seat("Chetan Das").click();
  await expect(seat("Chetan Das")).toHaveAttribute("aria-pressed", "false");
  await expect(counts).toContainText("Present1");

  // Search and filters.
  await field(page, "Search members").fill("bha");
  await expect(seat("Bhavna Rao")).toBeVisible();
  await expect(seat("Anil Kumar")).toHaveCount(0);
  await field(page, "Search members").fill("");
  await page.getByRole("button", { name: /^Present 1$/ }).click();
  await expect(seat("Anil Kumar")).toBeVisible();
  await expect(seat("Bhavna Rao")).toHaveCount(0);

  // Saved on the server: a reload keeps it.
  await saved();
  await page.reload();
  await expect(seat("Anil Kumar")).toHaveAttribute("aria-pressed", "true");
  await expect(seat("Chetan Das")).toHaveAttribute("aria-pressed", "false");

  // Other screens reflect it.
  await page.goto("/dashboard");
  await expect(page.getByRole("region", { name: "Key numbers" })).toContainText("Check-ins today1");
  await page.goto(anilUrl);
  await expect(text(page, "Visits").locator("..")).toContainText("1");
  await page.goto("/follow-ups");
  await expect(page.getByRole("region", { name: /Not visiting/ })).not.toContainText("Anil Kumar");

  // A past day: mark Bhavna for yesterday, today stays untouched.
  await page.goto("/attendance");
  await page.getByRole("link", { name: "Previous day" }).click();
  await expect(page).toHaveURL(new RegExp(`date=${addDays(today, -1)}`));
  await expect(counts).toContainText("Present0");
  await seat("Bhavna Rao").click();
  await expect(counts).toContainText("Present1");
  await saved();
  await page.reload();
  await expect(seat("Bhavna Rao")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Next day" }).click();
  await expect(seat("Bhavna Rao")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("link", { name: "Next day" })).toHaveCount(0);

  // Future dates fall back to today.
  await page.goto(`/attendance?date=${addDays(today, 3)}`);
  await expect(visible(page.getByText(/^Today, /))).toBeVisible();
});

test("another gym's attendance grid does not include these members", async ({ page }) => {
  await signInAs(page, "Neha Owner");
  await createGym(page, "Other Seat Gym");
  await page.goto("/attendance");
  await expect(text(page, "No active members yet. Add members and sell them a plan to fill the grid.")).toBeVisible();
  await expect(page.getByText("Anil Kumar")).toHaveCount(0);
});

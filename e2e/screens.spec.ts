// Visual check: saves desktop and mobile screenshots of the main pages to test-results/screens.
// Run with: SCREENS=1 npx playwright test --grep @screens
import { expect, test } from "@playwright/test";
import { addDays, addMember, addPlan, createGym, sellMembership, signInAs, todayIso } from "./helpers";

const PAGES = ["/", "/dashboard", "/members", "/attendance", "/follow-ups", "/leads", "/payments", "/expenses", "/reports", "/plans", "/team", "/members/new"];

test.describe.configure({ mode: "serial" });

test("seed demo gym @screens", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Iron Paradise");
  await addPlan(page, "Monthly", "30", "1500");
  await addPlan(page, "Weekly", "7", "400");
  const today = todayIso();
  const people: [string, string, string, string, string, number][] = [
    ["Rohan Sharma", "9876543210", "175", "78", "Weekly", 0],
    ["Ananya Iyer", "9822012345", "162", "55", "Monthly", -20],
    ["Mohammed Faiz", "9811198111", "180", "92", "Monthly", -40],
    ["Sneha Kulkarni", "9890011223", "158", "52", "Monthly", -5],
  ];
  for (const [name, phone, h, w, plan, start] of people) {
    await addMember(page, { name, phone, heightCm: h, weightKg: w, joinedOn: addDays(today, Math.min(start, 0) - 1) });
    await sellMembership(page, plan, { start: addDays(today, start), pay: name !== "Sneha Kulkarni" });
  }
  // Some attendance today and over the last few days.
  for (const back of [0, -1, -2, -4]) {
    await page.goto(`/attendance?date=${addDays(today, back)}`);
    const seats = page.getByRole("list", { name: "Seats" }).getByRole("button");
    await expect(seats.first()).toBeVisible();
    const n = await seats.count();
    for (let i = 0; i < n; i += back === 0 ? 1 : 2) {
      // Wait for each tap to register (taps before the page is ready are ignored).
      await expect(async () => {
        if ((await seats.nth(i).getAttribute("aria-pressed")) !== "true") await seats.nth(i).click();
        await expect(seats.nth(i)).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
      }).toPass({ timeout: 15000 });
    }
    await expect(page.getByRole("list", { name: "Seats" })).toHaveAttribute("aria-busy", "false");
  }
});

for (const [name, viewport] of [["desktop", { width: 1366, height: 860 }], ["mobile", { width: 390, height: 844 }]] as const) {
  test(`screenshots ${name} @screens`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await signInAs(page, "Vikram Owner");
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 }).filter({ visible: true }).first()).toBeVisible();
      await page.screenshot({ path: `test-results/screens/${name}${path === "/" ? "-home" : path.replaceAll("/", "-")}.png`, fullPage: true });
    }
    // A member profile.
    await page.goto("/members");
    await page.getByRole("link", { name: /Ananya Iyer/ }).filter({ visible: true }).first().click();
    await expect(page.getByRole("heading", { name: "Ananya Iyer" })).toBeVisible();
    // A few weight entries (desktop run only, so the mobile shot shows the same history).
    if (name === "desktop") {
      for (const [back, kg] of [[56, "58.4"], [42, "57.6"], [28, "57.9"], [14, "56.8"], [0, "56.1"]] as const) {
        await page.getByLabel("Weight (kg)", { exact: true }).filter({ visible: true }).fill(kg);
        await page.getByLabel("Date", { exact: true }).filter({ visible: true }).fill(addDays(todayIso(), -back));
        await page.getByRole("button", { name: "Log weight" }).click();
        await expect(page.getByRole("list", { name: "Weight entries" })).toContainText(`${kg} kg`);
      }
    }
    await page.screenshot({ path: `test-results/screens/${name}-member-profile.png`, fullPage: true });
  });
}

// Day and night mode: follows the device until someone chooses, the choice is remembered across
// pages and reloads, and the right theme is on the page before React loads (no flash).
import { expect, test, type Page } from "@playwright/test";
import { createGym, field, signInAs } from "./helpers";

const html = (page: Page) => page.locator("html");
const NIGHT = /theme-dark/;
const DAY = /^(?!.*theme-dark)/;

/** Records the <html> class the moment the HTML is parsed, before any React code has run. */
async function recordEarlyTheme(page: Page) {
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      (window as unknown as { earlyTheme: string }).earlyTheme = document.documentElement.className;
    });
  });
}
const earlyTheme = (page: Page) => page.evaluate(() => (window as unknown as { earlyTheme: string }).earlyTheme);

test("the theme follows the device until someone chooses", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(html(page)).toHaveClass(NIGHT);
  await expect(page.getByRole("button", { name: "Switch to day mode" })).toBeVisible();

  await page.emulateMedia({ colorScheme: "light" });
  await page.reload();
  await expect(html(page)).toHaveClass(DAY);
  await expect(page.getByRole("button", { name: "Switch to night mode" })).toBeVisible();
});

test("a chosen theme is remembered across reloads and pages, with no flash", async ({ page }) => {
  await recordEarlyTheme(page);
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(html(page)).toHaveClass(DAY);

  await page.getByRole("button", { name: "Switch to night mode" }).click();
  await expect(html(page)).toHaveClass(NIGHT);
  await expect(page.getByRole("button", { name: "Switch to day mode" })).toBeFocused();

  // The device still says light, but the choice wins, and it is already set when the HTML is parsed.
  await page.reload();
  await expect(html(page)).toHaveClass(NIGHT);
  expect(await earlyTheme(page)).toContain("theme-dark");

  // The same choice everywhere: the gym app, the member page and the admin area.
  await signInAs(page, "Vikram Owner");
  await expect(html(page)).toHaveClass(NIGHT);
  expect(await earlyTheme(page)).toContain("theme-dark");
  await page.goto("/account");
  await page.getByRole("button", { name: "Switch to day mode" }).click();
  await expect(html(page)).toHaveClass(DAY);
  await page.goto("/dashboard");
  expect(await earlyTheme(page)).not.toContain("theme-dark");
  await expect(html(page)).toHaveClass(DAY);
  // The phone header has its own switch.
  await page.getByRole("button", { name: "Switch to night mode" }).filter({ visible: true }).click();
  await expect(html(page)).toHaveClass(NIGHT);

  await signInAs(page, "Asha Admin");
  await page.goto("/admin");
  await expect(html(page)).toHaveClass(NIGHT);
  await page.getByRole("button", { name: "Switch to day mode" }).filter({ visible: true }).click();
  await expect(html(page)).toHaveClass(DAY);
});

test("screenshots of the main screens in both themes", async ({ page }) => {
  const shots: [string, string][] = [
    ["Vikram Owner", "/dashboard"],
    ["Vikram Owner", "/members"],
    ["Vikram Owner", "/attendance"],
    ["Vikram Owner", "/plan"],
    ["Asha Admin", "/admin"],
    ["Asha Admin", "/admin/gyms"],
  ];
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Theme Gym");
  await page.goto("/members/new");
  await field(page, "Full name").fill("Tara Theme");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByRole("heading", { name: "Tara Theme" })).toBeVisible();

  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `test-results/theme/home-${width}-${colorScheme}.png`, fullPage: true });
      let who = "";
      for (const [name, path] of shots) {
        if (name !== who) {
          await signInAs(page, name);
          who = name;
        }
        await page.goto(path);
        await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible();
        await page.waitForLoadState("networkidle");
        await page.screenshot({ path: `test-results/theme/${path.slice(1).replaceAll("/", "-")}-${width}-${colorScheme}.png`, fullPage: true });
      }
    }
  }
});

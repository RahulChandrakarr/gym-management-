// Accessibility and empty states: scans every page of a brand-new gym with axe (WCAG 2.1 A and AA)
// in both day and night mode, and saves a phone-size screenshot of each to test-results/a11y for a visual check.
import { writeFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { createGym, field, signInAs, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

const GYM = "Empty Check Gym";
const OWNER_PAGES = [
  "/dashboard",
  "/attendance",
  "/follow-ups",
  "/leads",
  "/members",
  "/members/new",
  "/members/import",
  "/payments",
  "/expenses",
  "/reports",
  "/plans",
  "/trainers",
  "/trainers/new",
  "/team",
  "/plan",
  "/more",
  "/account",
];

type Found = { page: string; id: string; impact: string; help: string; targets: string[] };

/** Scans a page twice: with the device set to light, then to dark (no saved choice, so the theme follows the device). */
async function scan(page: Page, path: string, found: Found[]) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto(path);
    await expect(page.locator("main, [role=main]").first()).toBeVisible();
    await expect(page.locator("html")).toHaveClass(colorScheme === "dark" ? /theme-dark/ : /^(?!.*theme-dark)/);
    // Let Suspense content stream in before scanning.
    await page.waitForLoadState("networkidle");
    // Let entrance animations (fade-ins) finish, so contrast is measured on the final colours.
    await page.waitForTimeout(1500);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).exclude("nextjs-portal").analyze();
    for (const v of result.violations) {
      found.push({ page: `${path} (${colorScheme})`, id: v.id, impact: v.impact ?? "", help: v.help, targets: v.nodes.slice(0, 4).map((n) => n.target.join(" ")) });
    }
    await page.screenshot({ path: `test-results/a11y/${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}-${colorScheme}.png`, fullPage: true });
  }
}

function report(found: Found[]) {
  const lines = found.map((f) => `${f.page} · ${f.impact} · ${f.id}: ${f.help}\n    ${f.targets.join("\n    ")}`);
  return lines.join("\n");
}

test.use({ viewport: { width: 390, height: 844 } });

test("every page of a new gym passes axe, on a phone-size screen", async ({ page }) => {
  // Public pages and every app page, each in both themes.
  test.setTimeout(600_000);
  const found: Found[] = [];
  // Errors in the browser console (including server render errors Next.js forwards in development).
  page.on("console", (m) => {
    if (m.type() === "error") found.push({ page: new URL(page.url()).pathname, id: "console-error", impact: "error", help: m.text().slice(0, 300), targets: [] });
  });
  for (const path of ["/", "/features", "/solutions", "/pricing", "/about", "/contact", "/help", "/changelog", "/terms", "/credits"]) await scan(page, path, found);
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  for (const path of OWNER_PAGES) await scan(page, path, found);

  // A member page with nothing in it yet, and the member's own page.
  await page.goto("/members/new");
  await field(page, "Full name").fill("Mira Empty");
  await field(page, "Email").fill("member@tallyo.test");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByRole("heading", { name: "Mira Empty" })).toBeVisible();
  const memberUrl = new URL(page.url()).pathname;
  await scan(page, memberUrl, found);

  await signInAs(page, "Priya Member");
  await page.getByRole("button", { name: `Open my ${GYM} membership` }).click();
  await expect(page).toHaveURL(/\/me$/);
  await scan(page, "/me", found);

  await signInAs(page, "Asha Admin");
  await scan(page, "/admin", found);
  await scan(page, "/admin/gyms", found);
  await scan(page, "/admin/gyms/new", found);

  // Free the dev member account again for the specs that follow.
  await signInAs(page, "Vikram Owner");
  await page.goto(memberUrl);
  page.once("dialog", (d) => d.accept());
  await visible(page.getByRole("button", { name: "Remove member" })).click();
  await expect(page).toHaveURL(/\/members$/);

  writeFileSync("test-results/a11y-found.json", JSON.stringify(found, null, 1));
  expect(found, report(found)).toEqual([]);
});

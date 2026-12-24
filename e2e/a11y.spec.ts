// Accessibility and empty states: scans every page of a brand-new gym with axe (WCAG 2.1 A and AA)
// and saves a phone-size screenshot of each to test-results/a11y for a visual check.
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
  "/more",
  "/account",
];

type Found = { page: string; id: string; impact: string; help: string; targets: string[] };

async function scan(page: Page, path: string, found: Found[]) {
  await page.goto(path);
  await expect(page.locator("main, [role=main]").first()).toBeVisible();
  // Let Suspense content stream in before scanning.
  await page.waitForLoadState("networkidle");
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).exclude("nextjs-portal").analyze();
  for (const v of result.violations) {
    found.push({ page: path, id: v.id, impact: v.impact ?? "", help: v.help, targets: v.nodes.slice(0, 4).map((n) => n.target.join(" ")) });
  }
  await page.screenshot({ path: `test-results/a11y/${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}.png`, fullPage: true });
}

function report(found: Found[]) {
  const lines = found.map((f) => `${f.page} · ${f.impact} · ${f.id}: ${f.help}\n    ${f.targets.join("\n    ")}`);
  return lines.join("\n");
}

test.use({ viewport: { width: 390, height: 844 } });

test("every page of a new gym passes axe, on a phone-size screen", async ({ page }) => {
  const found: Found[] = [];
  // Errors in the browser console (including server render errors Next.js forwards in development).
  page.on("console", (m) => {
    if (m.type() === "error") found.push({ page: new URL(page.url()).pathname, id: "console-error", impact: "error", help: m.text().slice(0, 300), targets: [] });
  });
  await scan(page, "/", found);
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

  // Free the dev member account again for the specs that follow.
  await signInAs(page, "Vikram Owner");
  await page.goto(memberUrl);
  page.once("dialog", (d) => d.accept());
  await visible(page.getByRole("button", { name: "Remove member" })).click();
  await expect(page).toHaveURL(/\/members$/);

  expect(found, report(found)).toEqual([]);
});

// Responsive check: every page, as every role, at phone, tablet and desktop widths.
// Fails when a page scrolls sideways; saves a screenshot of each to test-results/responsive for review.
import { expect, test, type Page } from "@playwright/test";
import { addPlan, createGym, field, hydrated, inviteStaffAndTrainer, joinGymAs, removeStaffAndTrainer, sellMembership, signInAs, text, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

const GYM = "Responsive Gym";
const WIDTHS = [360, 390, 768, 1024, 1440];
let memberPath = "";
let receiptPath = "";
let adminGymPath = "";

type Problem = { who: string; path: string; width: number; overflow: number; wide: string[] };

/** Visits each path at each width and records any sideways overflow, with the widest offending elements. */
async function sweep(page: Page, who: string, paths: string[], problems: Problem[]) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator("h1").filter({ visible: true }).first()).toBeVisible();
      await page.waitForLoadState("networkidle");
      const { overflow, wide } = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const overflow = document.documentElement.scrollWidth - vw;
        const wide: string[] = [];
        if (overflow > 0) {
          for (const el of Array.from(document.querySelectorAll("body *"))) {
            const r = el.getBoundingClientRect();
            // Ignore content inside its own scroll box (tables, swipe rows).
            let p = el.parentElement;
            let scrolls = false;
            while (p && p !== document.body) {
              const o = getComputedStyle(p).overflowX;
              if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") scrolls = true;
              p = p.parentElement;
            }
            if (!scrolls && r.right > vw + 1 && r.width > 0) wide.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} (${Math.round(r.right)}px)`);
            if (wide.length >= 5) break;
          }
        }
        return { overflow, wide };
      });
      if (overflow > 0) problems.push({ who, path, width, overflow, wide });
      const name = `${who}-${path === "/" ? "home" : path.slice(1).replace(/[/?=&]/g, "-")}-${width}`;
      await page.screenshot({ path: `test-results/responsive/${name}.png`, fullPage: true });
    }
  }
}

function report(problems: Problem[]) {
  return problems.map((p) => `${p.who} ${p.path} @${p.width}px scrolls ${p.overflow}px sideways\n    ${p.wide.join("\n    ")}`).join("\n");
}

test("set up a gym with data, a team and a connected member", async ({ page }) => {
  test.setTimeout(240_000);
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  await addPlan(page, "Monthly", "30", "1500");
  await page.goto("/members/new");
  await hydrated(field(page, "Full name"));
  await field(page, "Full name").fill("Riya Kapoor With A Rather Long Name");
  await field(page, "Phone").fill("9700000001");
  await field(page, "Email").fill("member@tallyo.test");
  await field(page, "Height (cm)").fill("165");
  await field(page, "Weight (kg)").fill("60");
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByRole("heading", { name: "Riya Kapoor With A Rather Long Name" })).toBeVisible();
  memberPath = new URL(page.url()).pathname;
  await sellMembership(page, "Monthly", { pay: true });
  await page.goto("/payments");
  await visible(page.getByRole("link", { name: /#\d+/ })).first().click();
  await expect(page.getByRole("heading", { name: /Receipt #/ })).toBeVisible();
  receiptPath = new URL(page.url()).pathname;

  await inviteStaffAndTrainer(page, GYM);
  await joinGymAs(page, "Ravi Staff", GYM);
  await joinGymAs(page, "Kabir Trainer", GYM);

  // Priya connects to this member unless an earlier spec already connected her elsewhere.
  await signInAs(page, "Priya Member");
  const open = page.getByRole("button", { name: `Open my ${GYM} membership` });
  if (await open.isVisible().catch(() => false)) await open.click();

  await signInAs(page, "Asha Admin");
  await page.goto("/admin/gyms");
  await page.getByRole("link", { name: GYM, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: GYM })).toBeVisible();
  adminGymPath = new URL(page.url()).pathname;
});

test("no page scrolls sideways at any width", async ({ page }) => {
  test.setTimeout(900_000);
  const problems: Problem[] = [];

  await sweep(page, "public", ["/", "/features", "/solutions", "/pricing", "/about", "/contact", "/help", "/changelog", "/terms", "/privacy", "/credits"], problems);

  await signInAs(page, "Vikram Owner");
  await page.goto("/dashboard");
  await expect(text(page, /Hello/).first()).toBeVisible();
  const owner = ["/dashboard", "/members", "/members/new", memberPath, `${memberPath}/edit`, `${memberPath}/membership`, `${memberPath}/payment`, "/members/import", "/attendance", "/follow-ups", "/leads", "/payments", receiptPath, "/expenses", "/reports", "/plans", "/trainers", "/trainers/new", "/team", "/plan", "/more", "/gyms/new", "/account"];
  await sweep(page, "owner", owner, problems);

  await signInAs(page, "Ravi Staff");
  await sweep(page, "staff", ["/dashboard", "/members", memberPath, "/attendance", "/follow-ups", "/payments", "/more"], problems);

  await signInAs(page, "Kabir Trainer");
  await sweep(page, "trainer", ["/dashboard", "/members", memberPath, "/attendance", "/more"], problems);

  await signInAs(page, "Priya Member");
  await sweep(page, "member", ["/me"], problems);

  await signInAs(page, "Asha Admin");
  await sweep(page, "admin", ["/admin", "/admin/gyms", "/admin/gyms/new", adminGymPath], problems);

  expect(problems, report(problems)).toEqual([]);
});

test("clean up the team", async ({ page }) => {
  await removeStaffAndTrainer(page, GYM);
});

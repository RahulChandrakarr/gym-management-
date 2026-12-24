import { expect, test, type Page } from "@playwright/test";

// The public website: home page sections, menus and the interactive parts. No sign-in needed.

async function noSideScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

test.describe("home page on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("menu, tour, calculator, questions and sign-up links work by touch", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Where gyms keep every member, and every rupee." })).toBeVisible();
    await noSideScroll(page);

    // The dropdowns are hidden; the menu button opens a full menu with groups.
    const site = page.getByRole("navigation", { name: "Site" });
    await expect(site.getByRole("button", { name: "Product" })).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.locator("#site-menu");
    await menu.getByText("Solutions", { exact: true }).click();
    await expect(menu.getByRole("link", { name: /Boxing and MMA/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: "Open menu" }).click();
    await menu.getByRole("link", { name: "Pricing" }).click();
    await expect(page).toHaveURL(/\/pricing$/);
    await expect(page.getByRole("heading", { level: 1, name: "Simple pricing, in rupees." })).toBeVisible();
    await page.goBack();

    // Take the tour jumps to the steps; on a phone every step shows its own picture.
    await page.getByRole("link", { name: "Take the tour" }).click();
    await expect(page).toHaveURL(/#tour$/);
    await page.getByRole("heading", { name: "WhatsApp the right people" }).scrollIntoViewIfNeeded();
    await expect(page.getByRole("heading", { name: "WhatsApp the right people" })).toBeInViewport();

    // Gym types swipe inside their own row, not the page.
    const types = page.getByRole("region", { name: "Gym types" });
    expect(await types.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await expect(types.getByRole("link", { name: /Boxing and MMA/ })).toHaveAttribute("href", "/solutions#boxing");

    // The savings calculator follows its sliders.
    const members = page.getByRole("slider", { name: "Active members" }).first();
    await members.fill("500");
    await expect(page.getByText("About 40 members a month drift away").first()).toBeVisible();

    // Questions open and close.
    const question = page.locator("details").filter({ hasText: "What does it replace?" });
    await question.locator("summary").click();
    await expect(question.getByText("The attendance register, the receipt book")).toBeVisible();
    await noSideScroll(page);

    // Every Start free button leads to sign-in (test sign-in in development).
    const starts = page.getByRole("link", { name: /Start free/ });
    expect(await starts.count()).toBeGreaterThanOrEqual(3);
    for (const href of await starts.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) expect(href).toMatch(/^\/(dev\/login|auth\/sign-up)$/);
  });
});

test.describe("home page on a desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("dropdowns, every section, tabs by keyboard and live pricing", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeHidden();
    const site = page.getByRole("navigation", { name: "Site" });

    // A dropdown opens on click, lists its pages and closes with Escape.
    const product = site.getByRole("button", { name: "Product" });
    await product.click();
    await expect(product).toHaveAttribute("aria-expanded", "true");
    await expect(site.getByRole("link", { name: /Attendance Tap a seat/ })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(site.getByRole("link", { name: /Attendance Tap a seat/ })).toBeHidden();

    await expect(page.getByRole("heading", { level: 1, name: "Where gyms keep every member, and every rupee." })).toBeVisible();
    await expect(page.getByRole("link", { name: "Take the tour" })).toBeInViewport();
    for (const name of ["Put the register away.", "Four things every gym runs on.", "From first enquiry to every renewal.", "Made for every kind of gym.", "Three ways to start.", "Everything your gym keeps track of.", "Built for the front desk.", "A tool for every corner of your gym.", "Their gym, in their pocket.", "Simple pricing for every gym.", "One saved renewal pays for a month.", "What gyms say about Tallyo.", "Questions about Tallyo.", "Start your next member in Tallyo."])
      await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeAttached();

    // The tour keeps its picture pinned and follows the step in the middle of the screen.
    await page.getByRole("heading", { name: "Watch renewals go up" }).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(page.getByText("06 / 06")).toBeVisible();
    await page.getByRole("heading", { name: "Never lose a walk-in again" }).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(page.getByText("01 / 06")).toBeVisible();

    // Tool groups switch.
    const groups = page.getByRole("tablist", { name: "Tool groups" });
    await groups.getByRole("tab", { name: /Coaching/ }).click();
    await expect(page.getByText("Weight tracker")).toBeVisible();

    // Reviews are labelled as samples until real ones arrive.
    // The marquee never stops moving, so scroll with the DOM instead of waiting for it to settle.
    await page.getByRole("list", { name: "Reviews", exact: true }).evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(page.getByRole("list", { name: "Reviews", exact: true }).getByText("Sample review").first()).toBeVisible();

    // Pricing comes from the database: Free, and Pro at ₹150 a month or ₹1,200 a year.
    const pricing = page.locator("#pricing");
    const pro = pricing.getByRole("listitem", { name: "Pro plan" });
    await expect(pricing.getByRole("listitem", { name: "Free plan" }).getByText("Up to 50 members")).toBeVisible();
    await expect(pro.getByText("₹150", { exact: true })).toBeVisible();
    await pricing.getByRole("button", { name: /Yearly/ }).click();
    await expect(pro.getByText("₹100", { exact: true })).toBeVisible();
    await expect(pro.getByText("₹1,200 billed once a year, save ₹600")).toBeVisible();
    await noSideScroll(page);
  });
});

test("every public page opens, with the shared header and footer", async ({ page }) => {
  const pages: [string, string][] = [
    ["/features", "Everything the front desk does, in one place."],
    ["/solutions", "Made for gyms, studios and trainers."],
    ["/pricing", "Simple pricing, in rupees."],
    ["/about", "Gyms deserve better than a register."],
    ["/contact", "Talk to a person."],
    ["/help", "How can we help?"],
    ["/changelog", "Every change, newest first."],
    ["/terms", "Terms of use"],
    ["/privacy", "Privacy policy"],
    ["/credits", "Photo credits"],
  ];
  for (const [path, h1] of pages) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: h1 })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Site" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Footer" })).toBeVisible();
  }

  // The pricing table follows the tiers in the database.
  await page.goto("/pricing");
  const table = page.getByRole("region", { name: "Plan comparison" });
  await expect(table.getByRole("row", { name: /Members Up to 50 Unlimited/ })).toBeVisible();
  await expect(table.getByRole("row", { name: /^Leads Not included Included$/ })).toBeVisible();

  // A footer link goes to its page; photos load.
  await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Boxing and MMA" }).click();
  await expect(page).toHaveURL(/\/solutions#boxing$/);
  const broken = await page.locator("img").evaluateAll((imgs) => (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
  expect(broken).toEqual([]);
});

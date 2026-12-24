import { expect, type Locator, type Page } from "@playwright/test";

// Next.js keeps recently visited pages in the DOM, hidden. Only look at what is on screen.
export const visible = (locator: Locator) => locator.filter({ visible: true });
export const field = (page: Page, label: string) => visible(page.getByLabel(label, { exact: true }));
export const text = (page: Page, value: string | RegExp) => visible(page.getByText(value));

/**
 * Waits until React has attached to the visible form holding `control`. Typing or clicking before
 * that can be lost: controlled inputs reset on hydration and early submit clicks do nothing.
 */
export async function hydrated(control: Locator) {
  await expect
    .poll(() => control.first().evaluate((el) => Object.keys(el.closest("form") ?? el).some((k) => k.startsWith("__reactFiber") || k.startsWith("__reactProps"))), {
      timeout: 30000,
    })
    .toBe(true);
}

export async function signInAs(page: Page, name: string) {
  await page.context().clearCookies();
  await page.goto("/dev/login");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await expect(page).not.toHaveURL(/\/dev\/login/);
}

/** Creates a gym and makes it the selected one. Works for new owners and owners who already have a gym. */
export async function createGym(page: Page, name: string) {
  if (!/\/gyms\/new/.test(page.url())) await page.goto("/gyms/new");
  await hydrated(field(page, "Gym name"));
  await field(page, "Gym name").fill(name);
  await field(page, "Address").fill("MG Road, Pune");
  await page.getByRole("button", { name: "Create gym" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: /^Hello/ })).toBeVisible();
}

export async function addMember(page: Page, m: { name: string; phone?: string; heightCm?: string; weightKg?: string; joinedOn?: string }) {
  await page.goto("/members/new");
  await hydrated(field(page, "Full name"));
  await field(page, "Full name").fill(m.name);
  if (m.joinedOn) await field(page, "Joining date").fill(m.joinedOn);
  if (m.phone) await field(page, "Phone").fill(m.phone);
  if (m.heightCm) await field(page, "Height (cm)").fill(m.heightCm);
  if (m.weightKg) await field(page, "Weight (kg)").fill(m.weightKg);
  await page.getByRole("button", { name: "Add member" }).click();
  await expect(page.getByRole("heading", { name: m.name })).toBeVisible();
}

export const todayIso = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
export const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export async function addPlan(page: Page, name: string, days: string, price: string) {
  await page.goto("/plans");
  await hydrated(field(page, "Plan name"));
  await field(page, "Plan name").fill(name);
  await field(page, "Duration (days)").fill(days);
  await field(page, "Price (₹)").fill(price);
  await page.getByRole("button", { name: "Add plan" }).click();
  await expect(field(page, "Plan name")).toHaveValue("");
}

/** On a member profile: sells a plan from a start date and, if asked, collects the full amount. */
export async function sellMembership(page: Page, plan: string, opts: { start?: string; pay?: boolean } = {}) {
  const memberUrl = page.url();
  await page.goto(`${memberUrl}/membership`);
  // The form is controlled by React: input typed before it hydrates is reset. Retry until the
  // plan and start date stick and the end date has been worked out from them.
  await hydrated(field(page, "Start date"));
  const startDefault = await field(page, "Start date").inputValue();
  const endDefault = await field(page, "End date").inputValue();
  await expect(async () => {
    await page.getByRole("radio", { name: new RegExp(plan) }).check();
    if (opts.start && opts.start !== startDefault) {
      await field(page, "Start date").fill(opts.start);
      await expect(field(page, "Start date")).toHaveValue(opts.start, { timeout: 1000 });
      await expect(field(page, "End date")).not.toHaveValue(endDefault, { timeout: 1000 });
    }
    await expect(page.getByRole("radio", { name: new RegExp(plan) })).toBeChecked({ timeout: 1000 });
  }).toPass({ timeout: 20000 });
  await page.getByRole("button", { name: "Save membership" }).click();
  await expect(page).toHaveURL(memberUrl);
  if (opts.pay) {
    await page.goto(`${memberUrl}/payment`);
    await hydrated(page.getByRole("button", { name: "Save payment" }));
    await page.getByRole("button", { name: "Save payment" }).click();
    await expect(page.getByRole("heading", { name: /Receipt #/ })).toBeVisible();
    await page.goto(memberUrl);
  }
}

/** Picks a gym in the sidebar switcher (owners of several gyms land on a default one after signing in). */
export async function pickGym(page: Page, name: string) {
  await page.goto("/dashboard");
  await expect(visible(page.getByRole("heading", { name: /Hello/ }))).toBeVisible();
  const picker = visible(page.getByRole("combobox", { name: "Switch gym" }));
  if ((await picker.count()) === 0) return;
  await picker.selectOption({ label: name });
  // The choice is saved by a server action; confirm it survived a fresh load.
  await expect(async () => {
    await page.goto("/dashboard");
    await expect(visible(page.getByRole("combobox", { name: "Switch gym" })).locator("option:checked")).toHaveText(name, { timeout: 5000 });
  }).toPass({ timeout: 30000 });
}

/** As the owner of `gym`: invites Ravi Staff (staff) and Kabir Trainer (trainer). */
export async function inviteStaffAndTrainer(page: Page, gym: string) {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, gym);
  for (const [email, role] of [
    ["staff@tallyo.test", null],
    ["trainer@tallyo.test", /^Trainer/],
  ] as const) {
    await page.goto("/team");
    await field(page, "Email").fill(email);
    if (role) await visible(page.getByRole("radio", { name: role })).check();
    await page.getByRole("button", { name: "Send invite" }).click();
    await expect(text(page, new RegExp(`Invitation saved\\. When ${email.replace(".", "\\.")}`))).toBeVisible();
  }
}

/** Signs in as an invited person, accepts the invitation to `gym` and switches to it. */
export async function joinGymAs(page: Page, name: string, gym: string) {
  await signInAs(page, name);
  await visible(page.getByRole("button", { name: `Join ${gym}` })).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await pickGym(page, gym);
}

/** As the owner: removes Ravi Staff and Kabir Trainer again, so later specs start with them gym-less. */
export async function removeStaffAndTrainer(page: Page, gym: string) {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, gym);
  await page.goto("/team");
  await expect(text(page, "People (3)")).toBeVisible();
  for (const [name, left] of [["Ravi Staff", 2], ["Kabir Trainer", 1]] as const) {
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: `Remove ${name}` }).click();
    await expect(text(page, `People (${left})`)).toBeVisible();
  }
}

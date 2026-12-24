import { expect, test, type Page } from "@playwright/test";
import { addDays, createGym, field, signInAs, text, todayIso, pickGym, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

const GYM = "Lead Gym";
const mainNav = (page: Page) => visible(page.getByRole("navigation", { name: "Main" }));
const lead = (page: Page, name: string) => page.getByRole("listitem", { name, exact: true });
const stageCount = (page: Page, label: string) => page.getByRole("region", { name: "Lead pipeline" }).locator("div").filter({ hasText: label }).first();

async function addLead(page: Page, l: { name: string; phone?: string; source?: string; interest?: string; followUpOn?: string }) {
  await field(page, "Name").fill(l.name);
  if (l.phone) await field(page, "Phone").fill(l.phone);
  if (l.source) await field(page, "Heard about us from").selectOption({ label: l.source });
  if (l.interest) await field(page, "Interested in").fill(l.interest);
  if (l.followUpOn) await field(page, "Follow up on").fill(l.followUpOn);
  await page.getByRole("button", { name: "Add lead" }).click();
}

test("owner adds enquiries, sees who to call today, and moves them along", async ({ page }) => {
  const today = todayIso();
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  await mainNav(page).getByRole("link", { name: "Leads" }).click();
  await expect(page.getByRole("heading", { name: "Leads", level: 1 })).toBeVisible();
  await expect(text(page, "No open leads. New enquiries you add show up here.")).toBeVisible();
  // The form suggests calling back tomorrow.
  await expect(field(page, "Follow up on")).toHaveValue(addDays(today, 1));

  await addLead(page, { name: "Anil Enquiry", phone: "96000 00001", source: "Instagram", interest: "Weight loss", followUpOn: today });
  await expect(text(page, "Anil Enquiry added to leads.")).toBeVisible();
  await addLead(page, { name: "Bina Later", phone: "9600000002", followUpOn: addDays(today, 3) });
  await expect(text(page, "Bina Later added to leads.")).toBeVisible();

  await addLead(page, { name: "Anil Again", phone: "9600000001" });
  await expect(text(page, "Anil Enquiry is already an open lead with this number")).toBeVisible();
  await expect(field(page, "Name")).toHaveValue("Anil Again");

  await expect(stageCount(page, "New enquiry")).toContainText("2");
  await expect(page.getByRole("region", { name: "Call today (1)" })).toContainText("Anil Enquiry");
  await expect(lead(page, "Anil Enquiry")).toContainText("Instagram · Weight loss");
  await expect(lead(page, "Anil Enquiry")).toContainText("Call today");
  await expect(lead(page, "Bina Later")).toContainText("Walk-in");

  // Other side: due leads show on the follow-up list with a ready WhatsApp message.
  await mainNav(page).getByRole("link", { name: "Follow-ups" }).click();
  const due = page.getByRole("region", { name: "Leads to call (1)" });
  await expect(due).toContainText("Anil Enquiry");
  await expect(due.getByRole("link", { name: "Message Anil Enquiry on WhatsApp" })).toHaveAttribute("href", /wa\.me\/919600000001\?text=Hi%20Anil/);

  // Moving Anil to a trial tomorrow takes him off today's list.
  await page.goto("/leads");
  await lead(page, "Anil Enquiry").getByLabel("Stage for Anil Enquiry").selectOption({ label: "Trial" });
  await lead(page, "Anil Enquiry").getByLabel("Follow up on for Anil Enquiry").fill(addDays(today, 1));
  await lead(page, "Anil Enquiry").getByRole("button", { name: "Save Anil Enquiry" }).click();
  await expect(lead(page, "Anil Enquiry")).toContainText("Call tomorrow");
  await expect(stageCount(page, "Trial")).toContainText("1");
  await expect(page.getByRole("region", { name: /Call today/ })).toHaveCount(0);
  await page.goto("/follow-ups");
  await expect(page.getByRole("region", { name: /Leads to call/ })).toHaveCount(0);

  // Bina is lost, then deleted.
  await page.goto("/leads");
  await lead(page, "Bina Later").getByLabel("Stage for Bina Later").selectOption({ label: "Lost" });
  await lead(page, "Bina Later").getByRole("button", { name: "Save Bina Later" }).click();
  await expect(lead(page, "Bina Later")).toHaveCount(0);
  await page.getByRole("navigation", { name: "Lead stages" }).getByRole("link", { name: "Lost" }).click();
  await expect(lead(page, "Bina Later")).toContainText("Lost");
  page.once("dialog", (d) => d.accept());
  await lead(page, "Bina Later").getByRole("button", { name: "Delete lead Bina Later" }).click();
  await expect(text(page, "No leads marked lost.")).toBeVisible();
});

test("staff marks a lead joined; the member appears for the owner; trainers have no leads", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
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

  await signInAs(page, "Ravi Staff");
  await visible(page.getByRole("button", { name: `Join ${GYM}` })).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await pickGym(page, GYM);
  await mainNav(page).getByRole("link", { name: "Leads" }).click();
  await lead(page, "Anil Enquiry").getByRole("button", { name: "Mark Anil Enquiry as joined" }).click();
  await expect(page).toHaveURL(/\/members\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "Anil Enquiry" })).toBeVisible();
  await expect(text(page, /Enquiry on .* · Instagram/)).toBeVisible();

  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/members");
  await expect(text(page, "Anil Enquiry")).toBeVisible();
  await page.goto("/leads?stage=JOINED");
  await expect(stageCount(page, "Joined")).toContainText("1");
  await expect(stageCount(page, "Joined")).toContainText("100% of closed leads");
  await lead(page, "Anil Enquiry").getByRole("link", { name: "View member" }).click();
  await expect(page.getByRole("heading", { name: "Anil Enquiry" })).toBeVisible();

  await signInAs(page, "Kabir Trainer");
  await visible(page.getByRole("button", { name: `Join ${GYM}` })).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await pickGym(page, GYM);
  await expect(mainNav(page).getByRole("link", { name: "Leads" })).toHaveCount(0);
  await page.goto("/leads");
  await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();

  // Leave staff and trainer without a gym for the specs that follow.
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/team");
  await expect(text(page, "People (3)")).toBeVisible();
  for (const [name, left] of [["Ravi Staff", 2], ["Kabir Trainer", 1]] as const) {
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: `Remove ${name}` }).click();
    await expect(text(page, `People (${left})`)).toBeVisible();
  }
});

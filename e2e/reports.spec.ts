import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { addDays, addMember, addPlan, createGym, field, sellMembership, signInAs, text, todayIso, pickGym, visible } from "./helpers";

test.describe.configure({ mode: "serial" });

const GYM = "Report Gym";
const mainNav = (page: Page) => visible(page.getByRole("navigation", { name: "Main" }));
const stat = (page: Page, label: string) => page.getByRole("region", { name: "Report totals" }).locator("div").filter({ has: page.getByText(label, { exact: true }) });
const planRow = (page: Page, name: string) => page.getByRole("row", { name });
let memberUrl = "";

/** Reads the files of an uncompressed ("stored") zip, which is how Tallyo writes .xlsx files. */
function unzipStored(buf: Buffer) {
  const files = new Map<string, string>();
  let at = 0;
  while (buf.readUInt32LE(at) === 0x04034b50) {
    expect(buf.readUInt16LE(at + 8), "stored, not compressed").toBe(0);
    const size = buf.readUInt32LE(at + 18);
    const nameLength = buf.readUInt16LE(at + 26);
    const extra = buf.readUInt16LE(at + 28);
    const name = buf.subarray(at + 30, at + 30 + nameLength).toString("utf8");
    const start = at + 30 + nameLength + extra;
    files.set(name, buf.subarray(start, start + size).toString("utf8"));
    at = start + size;
  }
  return files;
}

test("owner sees collections, new and lost members, plan popularity and peak hours", async ({ page }) => {
  const today = todayIso();
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  await addPlan(page, "Monthly", "30", "1000");
  await addPlan(page, "Quarterly", "90", "2500");

  await addMember(page, { name: "Rhea Paid", phone: "9500000001" });
  await sellMembership(page, "Monthly", { pay: true });
  await addMember(page, { name: "Rohan Paid", phone: "9500000002" });
  await sellMembership(page, "Monthly", { pay: true });
  await addMember(page, { name: "Riya Owes", phone: "9500000003" });
  await sellMembership(page, "Quarterly");
  memberUrl = page.url();
  // Plan ended 11 days ago and was not renewed: a lost member.
  await addMember(page, { name: "Raj Gone", phone: "9500000004", joinedOn: addDays(today, -40) });
  await sellMembership(page, "Monthly", { start: addDays(today, -40) });

  await page.goto("/attendance");
  const seat = page.getByRole("list", { name: "Seats" }).getByRole("button", { name: /Rhea Paid/ });
  await seat.click();
  await expect(seat).toHaveAttribute("aria-pressed", "true");

  await mainNav(page).getByRole("link", { name: "Reports" }).click();
  await expect(page.getByRole("heading", { name: "Reports", level: 1 })).toBeVisible();
  await expect(stat(page, "Collected")).toContainText("₹2,000");
  await expect(stat(page, "New members")).toContainText("4");
  await expect(stat(page, "Lost members")).toContainText("1");
  await expect(stat(page, "Check-ins")).toContainText("1");

  await expect(planRow(page, "Monthly")).toContainText("3");
  await expect(planRow(page, "Monthly")).toContainText("₹3,000");
  await expect(planRow(page, "Monthly")).toContainText("75% of sales");
  await expect(planRow(page, "Quarterly")).toContainText("₹2,500");

  // This month's row in the new and lost table.
  const monthName = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${today}T00:00:00Z`));
  await expect(page.getByRole("row", { name: new RegExp(`^${monthName}`) })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Peak hours/ })).toBeVisible();
});

test("owner downloads the reports as an Excel file", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/reports");
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download Excel" }).click()]);
  expect(download.suggestedFilename()).toBe("tallyo-report-report-gym.xlsx");
  const path = test.info().outputPath("report.xlsx");
  await download.saveAs(path);
  const buf = await readFile(path);
  expect(buf.subarray(0, 2).toString()).toBe("PK");

  const files = unzipStored(buf);
  const workbook = files.get("xl/workbook.xml") ?? "";
  for (const sheet of ["Monthly", "Plans", "Peak hours (90 days)", "Weekdays (90 days)"]) expect(workbook).toContain(`name="${sheet}"`);
  const monthly = files.get("xl/worksheets/sheet1.xml") ?? "";
  expect(monthly).toContain("Collected (₹)");
  expect(monthly).toContain(`<t xml:space="preserve">${todayIso().slice(0, 7)}</t>`);
  expect(monthly).toContain("<v>2000</v>");
  const plans = files.get("xl/worksheets/sheet2.xml") ?? "";
  expect(plans).toContain("Quarterly");
  expect(plans).toContain("<v>2500</v>");
});

test("staff collects a payment and the owner's report updates; trainers have no reports", async ({ page }) => {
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

  // Staff joins (they may already work at another gym, so the invite shows on their dashboard or gym setup).
  await signInAs(page, "Ravi Staff");
  await visible(page.getByRole("button", { name: `Join ${GYM}` })).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await pickGym(page, GYM);
  await expect(mainNav(page).getByRole("link", { name: "Reports" })).toBeVisible();
  await page.goto(`${new URL(memberUrl).pathname}/payment`);
  await page.getByRole("button", { name: "Save payment" }).click();
  await expect(page.getByRole("heading", { name: /Receipt #/ })).toBeVisible();
  await page.goto("/reports");
  await expect(stat(page, "Collected")).toContainText("₹4,500");

  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/reports");
  await expect(stat(page, "Collected")).toContainText("₹4,500");

  await signInAs(page, "Kabir Trainer");
  await visible(page.getByRole("button", { name: `Join ${GYM}` })).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await pickGym(page, GYM);
  await expect(mainNav(page).getByRole("link", { name: "Reports" })).toHaveCount(0);
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();
  const res = await page.request.get("/reports/export");
  expect(res.status()).toBe(403);

  // The owner removes both again; removed staff lose reports straight away.
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/team");
  await expect(text(page, "People (3)")).toBeVisible();
  for (const [name, left] of [["Ravi Staff", 2], ["Kabir Trainer", 1]] as const) {
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: `Remove ${name}` }).click();
    await expect(text(page, `People (${left})`)).toBeVisible();
  }
  await signInAs(page, "Ravi Staff");
  await expect(page).toHaveURL(/\/gyms\/new/);
  expect((await page.request.get("/reports/export", { maxRedirects: 0 })).status()).not.toBe(200);
});

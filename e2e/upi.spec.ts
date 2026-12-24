import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { expect, test } from "@playwright/test";
import { createGym, field, hydrated, pickGym, signInAs, text, visible } from "./helpers";

// Paying for Pro by UPI: the admin sets the UPI ID, the owner pays and enters the transaction ID,
// the admin approves (the gym moves to Pro) or rejects (the owner sees why).
// The UPI ID is a platform-wide setting, so whatever was there before is put back afterwards.

const sql = neon(process.env.DATABASE_URL!);
const GYM = "UPI Pay Gym";
const utr = () => String(Date.now()).slice(-12).padStart(12, "4");

let saved: { key: string; value: string }[] = [];
test.beforeAll(async () => {
  // A gym left over from an earlier, interrupted run would duplicate the name below.
  await sql`delete from "Gym" where name = ${GYM} and id in (select "gymId" from "GymUser" where "userId" = 'dev-owner')`;
  saved = (await sql`select key, value from "PlatformSetting" where key like 'upi.%'`) as { key: string; value: string }[];
});
test.afterAll(async () => {
  await sql`delete from "PlatformSetting" where key like 'upi.%'`;
  for (const s of saved) await sql`insert into "PlatformSetting" (key, value, "updatedAt") values (${s.key}, ${s.value}, now())`;
});

test("an owner pays for Pro by UPI and an admin approves or rejects it", async ({ page }) => {
  test.setTimeout(240_000);

  // Admin: a bad UPI ID is refused, a good one is saved.
  await signInAs(page, "Asha Admin");
  await page.goto("/admin/payments");
  await hydrated(field(page, "UPI ID"));
  await field(page, "UPI ID").fill("not a upi id");
  await field(page, "Name shown when paying").fill("Tallyo Test");
  await page.getByRole("button", { name: "Save UPI details" }).click();
  await expect(text(page, "Enter a UPI ID like yourname@okaxis.")).toBeVisible();
  await field(page, "UPI ID").fill("tallyo-test@okaxis");
  await page.getByRole("button", { name: "Save UPI details" }).click();
  await expect(text(page, /UPI details saved/)).toBeVisible();

  // Owner: the plan page shows a QR code and a UPI link with the amount filled in.
  const first = utr();
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  await page.goto("/plan");
  const upgrade = page.getByRole("region", { name: "Upgrade to Pro" });
  await expect(upgrade.getByRole("img", { name: "QR code to pay ₹150 to tallyo-test@okaxis" })).toBeVisible();
  const link = upgrade.getByRole("link", { name: "Open in UPI app" });
  await expect(link).toHaveAttribute("href", /^upi:\/\/pay\?pa=tallyo-test%40okaxis&pn=Tallyo%20Test&am=150\.00&cu=INR/);
  await hydrated(upgrade.getByLabel(/Transaction ID \(UTR\)/));
  await upgrade.getByRole("radio", { name: /1 year/ }).check();
  await expect(link).toHaveAttribute("href", /am=1200\.00/);
  const utrBox = upgrade.getByLabel(/Transaction ID \(UTR\)/);
  await utrBox.fill("12");
  await upgrade.getByRole("button", { name: "I have paid, send for approval" }).click();
  await expect(upgrade.getByRole("alert")).toContainText("Enter the UPI transaction ID");
  await utrBox.fill(first);
  await upgrade.getByRole("button", { name: "I have paid, send for approval" }).click();
  // The page switches to the waiting note at once, and keeps it after a reload. The yearly choice survived the error above.
  await expect(upgrade.getByRole("status")).toContainText(`₹1,200 (transaction ID ${first}) is waiting for approval`);
  await page.reload();
  await expect(page.getByRole("region", { name: "Upgrade to Pro" }).getByRole("status")).toContainText(`${first}) is waiting for approval`);

  // Admin: approve it. The gym moves to Pro for a year.
  await signInAs(page, "Asha Admin");
  await page.goto("/admin/payments");
  const row = page.getByRole("listitem", { name: `Payment from ${GYM}` });
  await expect(row).toContainText(first);
  await expect(row).toContainText("₹1,200 · 1 year");
  await hydrated(row.getByRole("button", { name: `Approve payment from ${GYM}` }));
  await row.getByRole("button", { name: `Approve payment from ${GYM}` }).click();
  // The payment leaves the waiting list and shows as approved under recent decisions.
  await expect(row).toHaveCount(0);
  await expect(page.getByRole("row", { name: new RegExp(first) })).toContainText("Approved");

  // Owner: on Pro, paid yearly with an end date; the same UTR cannot be used again.
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/plan");
  const current = page.getByRole("region", { name: "Current plan" });
  await expect(current).toContainText("Pro");
  await expect(current).toContainText(/Paid yearly, until/);
  const renew = page.getByRole("region", { name: "Renew Pro" });
  await hydrated(renew.getByLabel(/Transaction ID \(UTR\)/));
  await renew.getByLabel(/Transaction ID \(UTR\)/).fill(first);
  await renew.getByRole("button", { name: "I have paid, send for approval" }).click();
  await expect(renew.getByRole("alert")).toContainText("already been used");

  // A second payment that the admin rejects: the owner sees the reason and can pay again.
  const second = String(Number(first) + 1);
  await renew.getByLabel(/Transaction ID \(UTR\)/).fill(second);
  await renew.getByRole("button", { name: "I have paid, send for approval" }).click();
  await expect(renew.getByRole("status")).toContainText(`${second}) is waiting for approval`);

  await signInAs(page, "Asha Admin");
  await page.goto("/admin/payments");
  const row2 = page.getByRole("listitem", { name: `Payment from ${GYM}` });
  await expect(row2).toContainText(second);
  await hydrated(row2.getByRole("button", { name: "Reject", exact: true }));
  await row2.getByRole("button", { name: "Reject", exact: true }).click();
  await row2.getByLabel("Reason the owner will see").fill("No payment with this ID arrived");
  await row2.getByRole("button", { name: `Reject payment from ${GYM}` }).click();
  await expect(row2).toHaveCount(0);
  await expect(page.getByRole("row", { name: new RegExp(second) })).toContainText("Rejected");
  await expect(page.getByRole("row", { name: new RegExp(second) })).toContainText("No payment with this ID arrived");

  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/plan");
  await expect(visible(page.getByRole("region", { name: "Renew Pro" }).getByRole("alert"))).toContainText("was not approved: No payment with this ID arrived");
  await expect(page.getByRole("region", { name: "Renew Pro" }).getByRole("button", { name: "I have paid, send for approval" })).toBeVisible();
});

import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { addMember, createGym, inviteStaffAndTrainer, joinGymAs, pickGym, removeStaffAndTrainer, signInAs, text, visible } from "./helpers";
import { makeXlsx } from "./xlsx-file";

test.describe.configure({ mode: "serial" });

const GYM = "Import Gym";
const CSV = [
  "Name,Mobile No,Email,Gender,DOB,Date of Joining,Weight",
  "Asha Import,98000 00001,asha@example.com,F,15/08/1995,01/12/2026,60",
  "Bharat Import,+91 9800000002,,Male,,2026-11-15,",
  '"Kumar, Chetan",9800000003,,,,,',
  "Dup Person,9811111111,,,,,",
  ",9800000009,,,,,",
  "Bad Gender,9800000004,,X,,,",
  "Asha Twice,9800000001,,,,,",
].join("\r\n");

async function upload(page: Page, name: string, mimeType: string, buffer: Buffer) {
  await page.getByLabel("Member file").setInputFiles({ name, mimeType, buffer });
  await page.getByRole("button", { name: "Check file" }).click();
}
const status = (page: Page) => page.getByRole("status").filter({ hasText: "ready to import" });

test("owner imports members from a CSV, with a check before saving", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, GYM);
  await addMember(page, { name: "Existing Person", phone: "9811111111" });
  await page.goto("/members");
  await visible(page.getByRole("link", { name: "Import", exact: true })).click();
  await expect(page.getByRole("heading", { name: "Import members" })).toBeVisible();

  await upload(page, "notes.csv", "text/csv", Buffer.from("hello,world\n1,2\n"));
  await expect(text(page, /No "Name" column found/)).toBeVisible();

  await upload(page, "members.csv", "text/csv", Buffer.from(CSV));
  await expect(status(page)).toContainText("members.csv: 3 ready to import, 4 skipped.");
  await expect(text(page, "Columns found: Name, Phone, Email, Gender, Date of birth, Joined on, Weight (kg)")).toBeVisible();
  const skipped = page.getByRole("list", { name: "Skipped rows" });
  await expect(skipped).toContainText("Row 5 · Dup Person: Already a member with this phone");
  await expect(skipped).toContainText("Row 6 · (no name): No name");
  await expect(skipped).toContainText("Row 7 · Bad Gender: Gender should be Male, Female or Other");
  await expect(skipped).toContainText("Row 8 · Asha Twice: Same phone appears earlier in the file");
  // Nothing is saved until the import button.
  await expect(page.getByRole("row", { name: /Bharat Import/ })).toContainText("9800000002");
  await expect(page.getByRole("row", { name: /Bharat Import/ })).toContainText("15 Nov 2026");
  await page.goto("/members");
  await expect(text(page, "Asha Import")).toHaveCount(0);

  await page.goto("/members/import");
  await upload(page, "members.csv", "text/csv", Buffer.from(CSV));
  await page.getByRole("button", { name: "Import 3 members" }).click();
  await expect(page.getByRole("heading", { name: "3 members imported." })).toBeVisible();
  await page.getByRole("link", { name: "See members" }).click();
  await expect(text(page, "Kumar, Chetan")).toBeVisible();
  await visible(page.getByRole("link", { name: /Asha Import/ })).click();
  await expect(page.getByRole("heading", { name: "Asha Import" })).toBeVisible();
  await expect(text(page, "asha@example.com").first()).toBeVisible();
  await expect(text(page, "9800000001").first()).toBeVisible();

  // The same file again adds nobody.
  await page.goto("/members/import");
  await upload(page, "members.csv", "text/csv", Buffer.from(CSV));
  await expect(status(page)).toContainText("0 ready to import, 7 skipped.");
  await expect(page.getByRole("button", { name: /^Import \d/ })).toHaveCount(0);
});

test("owner imports from an Excel file; imported members show up in attendance", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/members/import");
  const file = makeXlsx([
    ["Full Name", "Phone Number", "Joining Date"],
    ["Deepa Excel", "9800000005", 46000],
    ["Esha Excel", 9800000006, "05/01/2026"],
  ]);
  await upload(page, "gym list.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", file);
  await expect(status(page)).toContainText("gym list.xlsx: 2 ready to import.");
  // Excel day 46000 is 9 Dec 2025; 05/01/2026 is read day first.
  await expect(page.getByRole("row", { name: /Deepa Excel/ })).toContainText("9 Dec 2025");
  await expect(page.getByRole("row", { name: /Esha Excel/ })).toContainText("5 Jan 2026");
  await page.getByRole("button", { name: "Import 2 members" }).click();
  await expect(page.getByRole("heading", { name: "2 members imported." })).toBeVisible();

  await page.goto("/attendance");
  await expect(page.getByRole("list", { name: "Seats" }).getByRole("button", { name: /Deepa Excel/ })).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByRole("region", { name: "Key numbers" })).toContainText("6");
});

test("templates download with the right columns", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await pickGym(page, GYM);
  await page.goto("/members/import");
  const [xlsx] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download the Excel template" }).click()]);
  expect(xlsx.suggestedFilename()).toBe("tallyo-members-template.xlsx");
  const xlsxText = (await readFile(await xlsx.path())).toString("utf8");
  expect(xlsxText).toContain("Date of birth");
  expect(xlsxText).toContain('name="How to fill"');
  const [csv] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "CSV template" }).click()]);
  expect((await readFile(await csv.path())).toString("utf8")).toBe("\uFEFFName,Phone,Email,Gender,Date of birth,Joined on,Height (cm),Weight (kg),Notes\r\n");
});

test("staff can import; trainers cannot", async ({ page }) => {
  await inviteStaffAndTrainer(page, GYM);
  await joinGymAs(page, "Ravi Staff", GYM);
  await page.goto("/members");
  await expect(visible(page.getByRole("link", { name: "Import", exact: true }))).toBeVisible();

  await joinGymAs(page, "Kabir Trainer", GYM);
  await page.goto("/members");
  await expect(text(page, "Deepa Excel")).toBeVisible();
  await expect(visible(page.getByRole("link", { name: "Import", exact: true }))).toHaveCount(0);
  await page.goto("/members/import");
  await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();
  expect((await page.request.get("/members/import/template?format=csv")).status()).toBe(403);

  await removeStaffAndTrainer(page, GYM);
});

import { expect, test } from "@playwright/test";
import { addMember, createGym, field, signInAs, text, visible } from "./helpers";

test("owner adds a trainer, assigns a member, and both profiles show the link", async ({ page }) => {
  await signInAs(page, "Vikram Owner");
  await createGym(page, "Trainer Test Gym");

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Trainers" }).click();
  await expect(text(page, "No trainers yet")).toBeVisible();

  await page.getByRole("link", { name: "Add trainer" }).click();
  await field(page, "Full name").fill("Kabir Singh");
  await field(page, "Phone").fill("99887 76655");
  await field(page, "Specialization").fill("Strength");
  await page.getByRole("button", { name: "Add trainer" }).click();
  await expect(page.getByRole("heading", { name: "Kabir Singh" })).toBeVisible();
  await expect(text(page, "No members assigned.", )).toBeVisible();
  const trainerUrl = page.url();

  // Same name again is refused.
  await page.goto("/trainers/new");
  await field(page, "Full name").fill("kabir singh");
  await page.getByRole("button", { name: "Add trainer" }).click();
  await expect(text(page, "A trainer with this name already exists")).toBeVisible();

  // Assign from the member side.
  await addMember(page, { name: "Sana Khan", phone: "9000011111" });
  const memberUrl = page.url();
  await page.getByRole("link", { name: "Edit" }).click();
  await field(page, "Assigned trainer").selectOption({ label: "Kabir Singh" });
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(visible(page.getByRole("link", { name: /Kabir Singh · Strength/ }))).toBeVisible();

  // Trainer side shows the member.
  await page.goto(trainerUrl);
  await expect(text(page, "Assigned members (1)")).toBeVisible();
  await expect(visible(page.getByRole("link", { name: /Sana Khan/ }))).toBeVisible();

  // Trainers list counts the member; search works.
  await page.goto("/trainers?q=strength");
  await expect(visible(page.getByRole("link", { name: /Kabir Singh/ }))).toContainText("1");

  // Edit the trainer.
  await page.goto(`${trainerUrl}/edit`);
  await field(page, "Specialization").fill("Weight loss");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(text(page, "Weight loss").first()).toBeVisible();

  // Removing the trainer keeps the member, without a trainer.
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Remove trainer" }).click();
  await expect(page).toHaveURL(/\/trainers$/);
  await expect(text(page, "No trainers yet")).toBeVisible();
  await page.goto(memberUrl);
  await expect(text(page, "Not assigned")).toBeVisible();
});

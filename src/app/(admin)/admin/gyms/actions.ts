"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { BillingCycle } from "@/generated/prisma/client";
import { findAccountByEmail, requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { TRIAL_DAYS } from "@/lib/features";
import { getTiers } from "@/lib/pricing";
import { TRAINING_TYPES } from "@/lib/training-types";

export type AdminGymValues = { name: string; address: string; phone: string; ownerEmail: string; ownerName: string; tierId: string };
export type AdminGymState = { error?: string; message?: string; values?: Partial<AdminGymValues> } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?\d{10,15}$/;


function read(formData: FormData) {
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  return { name: get("name"), address: get("address"), phone: get("phone").replace(/[\s()-]/g, ""), ownerEmail: get("ownerEmail").toLowerCase(), ownerName: get("ownerName"), tierId: get("tierId") };
}

function checkGym(v: { name: string; phone: string }): string | null {
  if (!v.name) return "Enter the gym's name.";
  if (v.name.length > 80) return "Keep the gym name under 80 characters.";
  if (v.phone && !PHONE.test(v.phone)) return "Enter a valid phone number.";
  return null;
}

function revalidateAdmin(gymId?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/gyms");
  if (gymId) revalidatePath(`/admin/gyms/${gymId}`);
  revalidatePath("/", "layout");
}

/** Creates a gym for an owner. A known account becomes the owner at once; otherwise the email gets an owner invitation. */
export async function adminCreateGym(_: AdminGymState, formData: FormData): Promise<AdminGymState> {
  const admin = await requireAdmin();
  const values = read(formData);
  const error = checkGym(values);
  if (error) return { error, values };
  if (!EMAIL.test(values.ownerEmail) || values.ownerEmail.length > 200) return { error: "Enter the owner's email address.", values };
  const tiers = await getTiers();
  const trial = values.tierId === "TRIAL";
  if (!trial && !tiers.some((t) => t.id === values.tierId)) return { error: "Choose a plan.", values };

  const account = await findAccountByEmail(values.ownerEmail);
  const gym = await db.gym.create({
    data: {
      name: values.name,
      address: values.address || null,
      phone: values.phone || null,
      tierId: trial ? "FREE" : values.tierId,
      trialEndsAt: trial ? new Date(Date.now() + TRIAL_DAYS * 86_400_000) : null,
      trainingTypes: { createMany: { data: TRAINING_TYPES.map(([name, category]) => ({ name, category })) } },
      ...(account
        ? { users: { create: { userId: account.userId, role: "OWNER", name: values.ownerName || account.name, email: values.ownerEmail } } }
        : { invites: { create: { email: values.ownerEmail, role: "OWNER", invitedById: admin.id, invitedByName: "Tallyo" } } }),
    },
  });
  revalidateAdmin();
  redirect(`/admin/gyms/${gym.id}`);
}

export async function adminUpdateGym(gymId: string, _: AdminGymState, formData: FormData): Promise<AdminGymState> {
  await requireAdmin();
  const values = read(formData);
  const error = checkGym(values);
  if (error) return { error, values };
  const { count } = await db.gym.updateMany({ where: { id: gymId }, data: { name: values.name, address: values.address || null, phone: values.phone || null } });
  if (!count) return { error: "This gym no longer exists." };
  revalidateAdmin(gymId);
  return { message: "Saved." };
}

/** Sets the gym's tier and billing, and starts, extends or ends its trial. */
export async function adminSetPlan(gymId: string, _: AdminGymState, formData: FormData): Promise<AdminGymState> {
  await requireAdmin();
  const tierId = String(formData.get("tierId") ?? "");
  const cycle = String(formData.get("billingCycle") ?? "");
  const trial = String(formData.get("trial") ?? "keep");
  const tiers = await getTiers();
  const tier = tiers.find((t) => t.id === tierId);
  if (!tier) return { error: "Choose a plan." };
  const paid = tier.monthlyPricePaise > 0 || tier.yearlyPricePaise > 0;
  const billingCycle: BillingCycle | null = paid && (cycle === "MONTHLY" || cycle === "YEARLY") ? cycle : null;
  if (paid && !billingCycle) return { error: "Choose monthly or yearly billing for a paid plan." };
  const trialEndsAt = trial === "end" ? new Date(Date.now() - 1000) : trial === "start" ? new Date(Date.now() + TRIAL_DAYS * 86_400_000) : undefined;
  const { count } = await db.gym.updateMany({ where: { id: gymId }, data: { tierId, billingCycle, paidUntil: null, ...(trialEndsAt ? { trialEndsAt } : {}) } });
  if (!count) return { error: "This gym no longer exists." };
  revalidateAdmin(gymId);
  return { message: `Plan saved: ${tier.name}${billingCycle ? `, billed ${billingCycle === "YEARLY" ? "yearly" : "monthly"}` : ""}${trial === "start" ? `, with a ${TRIAL_DAYS}-day trial` : trial === "end" ? ", trial ended" : ""}.` };
}

/** Deletes the gym and everything in it. The admin must type the gym's name. */
export async function adminDeleteGym(gymId: string, _: AdminGymState, formData: FormData): Promise<AdminGymState> {
  await requireAdmin();
  const gym = await db.gym.findUnique({ where: { id: gymId }, select: { name: true } });
  if (!gym) return { error: "This gym no longer exists." };
  if (String(formData.get("confirm") ?? "").trim() !== gym.name) return { error: `Type ${gym.name} to confirm.` };
  // Everything in the gym (members, payments, attendance, team...) is deleted with it by the database.
  await db.gym.delete({ where: { id: gymId } });
  revalidateAdmin();
  redirect("/admin/gyms");
}

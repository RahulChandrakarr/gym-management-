"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { canManagePlans, getGymContext } from "@/lib/gym";
import { MAX_PAISE, parseRupees } from "@/lib/money";

export type PlanValues = { name: string; durationDays: string; price: string; description: string };
export type PlanFormState = { error?: string; fieldErrors?: Partial<Record<keyof PlanValues, string>>; values?: PlanValues; savedAt?: number } | null;

function read(formData: FormData): PlanValues {
  const t = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v.trim() : "";
  };
  return { name: t("name"), durationDays: t("durationDays"), price: t("price"), description: t("description") };
}

async function validate(gymId: string, v: PlanValues, planId?: string) {
  const errors: Partial<Record<keyof PlanValues, string>> = {};
  if (!v.name) errors.name = "Enter a plan name";
  else if (v.name.length > 60) errors.name = "Keep the name under 60 characters";
  const days = Number(v.durationDays);
  if (!Number.isInteger(days) || days < 1 || days > 3650) errors.durationDays = "Enter 1 to 3650 days";
  const pricePaise = parseRupees(v.price);
  if (pricePaise === null || pricePaise > MAX_PAISE) errors.price = "Enter a price in rupees, like 1500";
  if (v.description.length > 300) errors.description = "Keep this under 300 characters";
  if (!errors.name) {
    const clash = await db.membershipPlan.findFirst({
      where: { gymId, name: { equals: v.name, mode: "insensitive" }, ...(planId && { NOT: { id: planId } }) },
      select: { id: true },
    });
    if (clash) errors.name = "A plan with this name already exists";
  }
  return { errors, data: { name: v.name, durationDays: days, pricePaise: pricePaise ?? 0, description: v.description || null } };
}

export async function createPlan(_: PlanFormState, formData: FormData): Promise<PlanFormState> {
  const { gym, role } = await getGymContext();
  const values = read(formData);
  if (!canManagePlans(role)) return { error: "Only the gym owner can change plans.", values };
  const { errors, data } = await validate(gym.id, values);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors, values };
  await db.membershipPlan.create({ data: { ...data, gymId: gym.id } });
  revalidatePath("/plans");
  return { savedAt: Date.now() };
}

export async function updatePlan(planId: string, _: PlanFormState, formData: FormData): Promise<PlanFormState> {
  const { gym, role } = await getGymContext();
  const values = read(formData);
  if (!canManagePlans(role)) return { error: "Only the gym owner can change plans.", values };
  const { errors, data } = await validate(gym.id, values, planId);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors, values };
  // Existing memberships keep the name and price they were sold at.
  await db.membershipPlan.updateMany({ where: { id: planId, gymId: gym.id }, data });
  revalidatePath("/plans");
  redirect("/plans");
}

export async function setPlanActive(planId: string, isActive: boolean) {
  const { gym, role } = await getGymContext();
  if (!canManagePlans(role)) return;
  await db.membershipPlan.updateMany({ where: { id: planId, gymId: gym.id }, data: { isActive } });
  revalidatePath("/plans");
}

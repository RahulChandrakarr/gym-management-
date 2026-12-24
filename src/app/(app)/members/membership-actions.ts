"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { fromISODate, isISODate } from "@/lib/dates";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { MAX_PAISE, parseRupees } from "@/lib/money";

export type MembershipValues = { planId: string; startDate: string; endDate: string; price: string; discount: string; notes: string };
export type MembershipFormState = {
  error?: string;
  fieldErrors?: Partial<Record<keyof MembershipValues, string>>;
  values?: MembershipValues;
} | null;

export async function createMembership(memberId: string, _: MembershipFormState, formData: FormData): Promise<MembershipFormState> {
  const { gym, role } = await getGymContext();
  const t = (k: keyof MembershipValues) => {
    const v = formData.get(k);
    return typeof v === "string" ? v.trim() : "";
  };
  const values: MembershipValues = {
    planId: t("planId"),
    startDate: t("startDate"),
    endDate: t("endDate"),
    price: t("price"),
    discount: t("discount"),
    notes: t("notes"),
  };
  if (!canManageMembers(role)) return { error: "You don't have permission to add memberships.", values };

  const errors: Partial<Record<keyof MembershipValues, string>> = {};
  const [member, plan] = await Promise.all([
    db.member.findFirst({ where: { id: memberId, gymId: gym.id }, select: { id: true } }),
    values.planId ? db.membershipPlan.findFirst({ where: { id: values.planId, gymId: gym.id } }) : null,
  ]);
  if (!member) return { error: "This member no longer exists.", values };
  const frozen = await db.membership.findFirst({ where: { gymId: gym.id, memberId, frozenOn: { not: null } }, select: { id: true } });
  if (frozen) return { error: "This member's plan is frozen. Resume it before adding a new plan.", values };
  if (!plan) errors.planId = "Choose a plan";
  if (!isISODate(values.startDate)) errors.startDate = "Enter a start date";
  if (!isISODate(values.endDate)) errors.endDate = "Enter an end date";
  else if (!errors.startDate && values.endDate < values.startDate) errors.endDate = "End date must be on or after the start date";
  const pricePaise = parseRupees(values.price);
  if (pricePaise === null || pricePaise > MAX_PAISE) errors.price = "Enter the price in rupees";
  const discountPaise = values.discount ? parseRupees(values.discount) : 0;
  if (discountPaise === null) errors.discount = "Enter the discount in rupees";
  else if (pricePaise !== null && discountPaise > pricePaise) errors.discount = "Discount can't be more than the price";
  if (values.notes.length > 500) errors.notes = "Keep notes under 500 characters";
  if (Object.keys(errors).length || !plan) return { error: "Please fix the highlighted fields.", fieldErrors: errors, values };

  await db.$transaction([
    db.membership.create({
      data: {
        gymId: gym.id,
        memberId,
        planId: plan.id,
        planName: plan.name,
        startDate: fromISODate(values.startDate),
        endDate: fromISODate(values.endDate),
        pricePaise: pricePaise!,
        discountPaise: discountPaise!,
        notes: values.notes || null,
      },
    }),
    // A new membership brings an expired or inactive member back.
    db.member.updateMany({ where: { id: memberId, gymId: gym.id }, data: { status: "ACTIVE" } }),
  ]);
  revalidatePath("/members");
  revalidatePath("/dashboard");
  redirect(`/members/${memberId}`);
}

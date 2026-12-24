"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PaymentMode } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { isISODate, todayISO } from "@/lib/dates";
import { canDeleteMembers, canManageMembers, getGymContext } from "@/lib/gym";
import { MAX_PAISE, parseRupees } from "@/lib/money";
import { PAYMENT_MODES, paidAtFor } from "@/lib/payments";

export type PaymentValues = { amount: string; mode: string; paidOn: string; membershipId: string; note: string };
export type PaymentFormState = {
  error?: string;
  fieldErrors?: Partial<Record<keyof PaymentValues, string>>;
  values?: PaymentValues;
} | null;

export async function recordPayment(memberId: string, _: PaymentFormState, formData: FormData): Promise<PaymentFormState> {
  const { gym, role, user } = await getGymContext();
  const t = (k: keyof PaymentValues) => {
    const v = formData.get(k);
    return typeof v === "string" ? v.trim() : "";
  };
  const values: PaymentValues = { amount: t("amount"), mode: t("mode"), paidOn: t("paidOn"), membershipId: t("membershipId"), note: t("note") };
  if (!canManageMembers(role)) return { error: "You don't have permission to record payments.", values };

  const errors: Partial<Record<keyof PaymentValues, string>> = {};
  const amountPaise = parseRupees(values.amount);
  if (amountPaise === null || amountPaise <= 0 || amountPaise > MAX_PAISE) errors.amount = "Enter the amount received in rupees";
  if (!PAYMENT_MODES.some((m) => m.value === values.mode)) errors.mode = "Choose how they paid";
  const today = todayISO();
  if (!isISODate(values.paidOn) || values.paidOn > today) errors.paidOn = "Enter a date that isn't in the future";
  if (values.note.length > 300) errors.note = "Keep the note under 300 characters";

  const [member, membership] = await Promise.all([
    db.member.findFirst({ where: { id: memberId, gymId: gym.id }, select: { id: true } }),
    values.membershipId
      ? db.membership.findFirst({ where: { id: values.membershipId, gymId: gym.id, memberId }, select: { id: true } })
      : null,
  ]);
  if (!member) return { error: "This member no longer exists.", values };
  if (values.membershipId && !membership) errors.membershipId = "Choose one of this member's memberships";
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors, values };

  const payment = await db.$transaction(async (tx) => {
    // Atomic increment, so two desks recording at once never share a receipt number.
    const { nextReceiptNo } = await tx.gym.update({
      where: { id: gym.id },
      data: { nextReceiptNo: { increment: 1 } },
      select: { nextReceiptNo: true },
    });
    return tx.payment.create({
      data: {
        gymId: gym.id,
        receiptNo: nextReceiptNo - 1,
        memberId,
        membershipId: membership?.id ?? null,
        amountPaise: amountPaise!,
        mode: values.mode as PaymentMode,
        note: values.note || null,
        paidAt: paidAtFor(values.paidOn, today),
        createdById: user.id,
        createdByName: user.name || user.email,
      },
    });
  });
  revalidatePath("/members");
  revalidatePath("/payments");
  revalidatePath("/dashboard");
  redirect(`/receipts/${payment.id}`);
}

export async function reversePayment(paymentId: string, _state: { error?: string } | null, formData: FormData): Promise<{ error?: string } | null> {
  const { gym, role } = await getGymContext();
  if (!canDeleteMembers(role)) return { error: "Only the gym owner can reverse payments." };
  const reasonRaw = formData.get("reason");
  const reason = typeof reasonRaw === "string" ? reasonRaw.trim().slice(0, 200) : "";
  if (!reason) return { error: "Say why this payment is being reversed." };
  // Payments are never deleted, so the receipt number stays used and the history stays honest.
  const { count } = await db.payment.updateMany({
    where: { id: paymentId, gymId: gym.id, reversedAt: null },
    data: { reversedAt: new Date(), reversalReason: reason },
  });
  if (count === 0) return { error: "This payment was already reversed or no longer exists." };
  revalidatePath("/members");
  revalidatePath("/payments");
  revalidatePath("/dashboard");
  revalidatePath(`/receipts/${paymentId}`);
  return null;
}

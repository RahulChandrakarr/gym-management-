"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { nextPaidUntil, saveUpiSettings, VPA } from "@/lib/upi";

export type AdminPayState = { error?: string; message?: string; values?: { vpa: string; payee: string } } | null;

function revalidate() {
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

/** Sets the UPI ID and name that gym owners pay to. */
export async function saveUpi(_: AdminPayState, formData: FormData): Promise<AdminPayState> {
  await requireAdmin();
  const vpa = String(formData.get("vpa") ?? "").trim().toLowerCase();
  const payee = String(formData.get("payee") ?? "").trim();
  const values = { vpa, payee };
  if (!VPA.test(vpa)) return { error: "Enter a UPI ID like yourname@okaxis.", values };
  if (!payee) return { error: "Enter the name people see when they pay.", values };
  if (payee.length > 50) return { error: "Keep the name under 50 characters.", values };
  await saveUpiSettings(values);
  revalidate();
  return { message: "UPI details saved. Gym owners now see them on their plan page.", values };
}

/** Approves a payment: the gym moves to the paid tier, and its paid period starts or is extended. */
export async function approveUpgrade(id: string): Promise<AdminPayState> {
  const admin = await requireAdmin();
  const req = await db.upgradeRequest.findUnique({ where: { id }, include: { gym: { select: { paidUntil: true, tierId: true, name: true } } } });
  if (!req) return { error: "This payment no longer exists." };
  if (req.status !== "PENDING") return { error: "This payment has already been decided." };
  const paidUntil = nextPaidUntil(req.gym.tierId === req.tierId ? req.gym.paidUntil : null, req.billingCycle);
  // Only a still-pending request is approved, so two admins clicking at once cannot both extend the plan.
  const done = await db.$transaction(async (tx) => {
    const { count } = await tx.upgradeRequest.updateMany({ where: { id, status: "PENDING" }, data: { status: "APPROVED", decidedAt: new Date(), decidedByName: admin.name || admin.email } });
    if (!count) return false;
    await tx.gym.update({ where: { id: req.gymId }, data: { tierId: req.tierId, billingCycle: req.billingCycle, paidUntil } });
    return true;
  });
  if (!done) return { error: "This payment has already been decided." };
  revalidate();
  return { message: `Approved. ${req.gym.name} is on Pro until ${paidUntil.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}.` };
}

/** Rejects a payment that did not arrive or does not match, with a reason the owner sees. */
export async function rejectUpgrade(id: string, _: AdminPayState, formData: FormData): Promise<AdminPayState> {
  const admin = await requireAdmin();
  const reason = String(formData.get("reason") ?? "").trim();
  if (!reason) return { error: "Say why, so the owner knows what to fix." };
  if (reason.length > 200) return { error: "Keep the reason under 200 characters." };
  const { count } = await db.upgradeRequest.updateMany({ where: { id, status: "PENDING" }, data: { status: "REJECTED", rejectReason: reason, decidedAt: new Date(), decidedByName: admin.name || admin.email } });
  if (!count) return { error: "This payment has already been decided." };
  revalidate();
  return { message: "Rejected. The owner sees your reason on their plan page." };
}

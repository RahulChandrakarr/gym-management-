import "server-only";
import type { PaymentMode } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fromISODate, toISODate } from "@/lib/dates";

export const PAYMENT_MODES: { value: PaymentMode; label: string }[] = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "CARD", label: "Card" },
  { value: "BANK", label: "Bank transfer" },
];

export const modeLabel = (mode: PaymentMode) => PAYMENT_MODES.find((m) => m.value === mode)?.label ?? mode;

// India time offset, used to turn calendar days into instants.
const IST_MS = 330 * 60_000;

/** What a member has been charged, has paid and still owes, across all memberships. */
export async function memberBalance(gymId: string, memberId: string) {
  const [charged, paid] = await Promise.all([
    db.membership.aggregate({ where: { gymId, memberId }, _sum: { pricePaise: true, discountPaise: true } }),
    db.payment.aggregate({ where: { gymId, memberId, reversedAt: null }, _sum: { amountPaise: true } }),
  ]);
  const chargedPaise = (charged._sum.pricePaise ?? 0) - (charged._sum.discountPaise ?? 0);
  const paidPaise = paid._sum.amountPaise ?? 0;
  return { chargedPaise, paidPaise, duePaise: Math.max(0, chargedPaise - paidPaise) };
}

export async function listMemberPayments(gymId: string, memberId: string) {
  return db.payment.findMany({
    where: { gymId, memberId },
    orderBy: { paidAt: "desc" },
    take: 20,
    select: { id: true, receiptNo: true, amountPaise: true, mode: true, paidAt: true, reversedAt: true },
  });
}

export async function getPayment(gymId: string, id: string) {
  return db.payment.findFirst({
    where: { id, gymId },
    include: {
      gym: { select: { name: true, address: true, phone: true } },
      member: { select: { id: true, fullName: true, phone: true } },
      membership: { select: { planName: true, startDate: true, endDate: true } },
    },
  });
}

/** Payments in a calendar month ("2026-12"), with totals by mode. Reversed payments are listed but not counted. */
export async function listPaymentsForMonth(gymId: string, month: string) {
  const start = new Date(fromISODate(`${month}-01`).getTime() - IST_MS);
  const [y, m] = month.split("-").map(Number);
  const nextMonth = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  const end = new Date(fromISODate(`${nextMonth}-01`).getTime() - IST_MS);

  const payments = await db.payment.findMany({
    where: { gymId, paidAt: { gte: start, lt: end } },
    orderBy: { paidAt: "desc" },
    include: { member: { select: { id: true, fullName: true } } },
  });
  const byMode: Record<PaymentMode, number> = { CASH: 0, UPI: 0, CARD: 0, BANK: 0 };
  let total = 0;
  for (const p of payments) {
    if (p.reversedAt) continue;
    byMode[p.mode] += p.amountPaise;
    total += p.amountPaise;
  }
  return { payments, byMode, total };
}

/** Members who owe money, largest dues first. */
export async function membersWithDues(gymId: string) {
  const [charged, paid] = await Promise.all([
    db.membership.groupBy({ by: ["memberId"], where: { gymId }, _sum: { pricePaise: true, discountPaise: true } }),
    db.payment.groupBy({ by: ["memberId"], where: { gymId, reversedAt: null }, _sum: { amountPaise: true } }),
  ]);
  const paidBy = new Map(paid.map((p) => [p.memberId, p._sum.amountPaise ?? 0]));
  const dues = charged
    .map((c) => ({
      memberId: c.memberId,
      duePaise: (c._sum.pricePaise ?? 0) - (c._sum.discountPaise ?? 0) - (paidBy.get(c.memberId) ?? 0),
    }))
    .filter((d) => d.duePaise > 0);
  if (dues.length === 0) return [];
  const members = await db.member.findMany({
    where: { gymId, id: { in: dues.map((d) => d.memberId) } },
    select: { id: true, fullName: true, phone: true },
  });
  const byId = new Map(members.map((m) => [m.id, m]));
  return dues
    .map((d) => ({ ...d, member: byId.get(d.memberId)! }))
    .filter((d) => d.member)
    .sort((a, b) => b.duePaise - a.duePaise);
}

/** Turns a calendar day into the instant a payment is stored at: now for today, midday otherwise. */
export function paidAtFor(day: string, today: string): Date {
  if (day === today) return new Date();
  return new Date(fromISODate(day).getTime() + 12 * 3_600_000 - IST_MS);
}

export function paymentDay(paidAt: Date): string {
  return toISODate(new Date(paidAt.getTime() + IST_MS));
}

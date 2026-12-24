import "server-only";
import { listWeights } from "@/lib/weight";
import { db } from "@/lib/db";
import { addDays, gymDayOf, gymDayRange, todayISO, toISODate } from "@/lib/dates";
import { memberBalance } from "@/lib/payments";

/** Gym memberships recorded with this email that nobody has connected yet. */
export async function memberClaimsFor(email: string) {
  if (!email) return [];
  return db.member.findMany({
    where: { email: { equals: email, mode: "insensitive" }, userId: null },
    select: { id: true, fullName: true, gym: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export const PORTAL_DAYS = 28;

/** Everything a member sees about themselves. Null when the user is not connected to a member. */
export async function getPortal(userId: string) {
  const member = await db.member.findUnique({
    where: { userId },
    include: {
      gym: { select: { name: true, phone: true, address: true } },
      trainer: { select: { fullName: true, phone: true, specialization: true } },
      memberships: { orderBy: { endDate: "desc" }, take: 5 },
    },
  });
  if (!member) return null;

  const today = todayISO();
  const from = gymDayRange(addDays(today, -(PORTAL_DAYS - 1))).start;
  const monthStart = gymDayRange(`${today.slice(0, 7)}-01`).start;
  const [balance, payments, visits, visitsThisMonth, sessions, weights] = await Promise.all([
    memberBalance(member.gymId, member.id),
    db.payment.findMany({
      where: { gymId: member.gymId, memberId: member.id, reversedAt: null },
      orderBy: { paidAt: "desc" },
      take: 10,
      select: { id: true, receiptNo: true, amountPaise: true, mode: true, paidAt: true },
    }),
    db.attendance.findMany({
      where: { gymId: member.gymId, memberId: member.id, checkInAt: { gte: from } },
      select: { checkInAt: true },
    }),
    db.attendance.count({ where: { gymId: member.gymId, memberId: member.id, checkInAt: { gte: monthStart } } }),
    db.trainingSession.findMany({
      where: { gymId: member.gymId, memberId: member.id },
      orderBy: [{ sessionDate: "desc" }, { createdAt: "desc" }],
      take: 10,
      include: { trainingType: { select: { name: true } } },
    }),
    listWeights(member.gymId, member.id),
  ]);

  return {
    gymId: member.gymId,
    member: {
      id: member.id,
      fullName: member.fullName,
      heightCm: member.heightCm?.toNumber() ?? null,
      weightKg: member.weightKg?.toNumber() ?? null,
      bodyNotes: member.bodyNotes,
      dietPlan: member.dietPlan,
    },
    gym: member.gym,
    trainer: member.trainer,
    memberships: member.memberships.map((m) => ({
      id: m.id,
      planName: m.planName,
      startDate: toISODate(m.startDate),
      endDate: toISODate(m.endDate),
      frozenOn: m.frozenOn ? toISODate(m.frozenOn) : null,
    })),
    balance,
    payments,
    visitedDays: new Set(visits.map((v) => gymDayOf(v.checkInAt))),
    visitsThisMonth,
    weights,
    sessions: sessions.map((s) => ({
      id: s.id,
      day: toISODate(s.sessionDate),
      type: s.trainingType?.name ?? "Workout",
      durationMinutes: s.durationMinutes,
      notes: s.notes,
      loggedByName: s.loggedByName,
    })),
  };
}

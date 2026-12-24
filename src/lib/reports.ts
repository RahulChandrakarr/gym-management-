import "server-only";
import { db } from "@/lib/db";
import { addDays, fromISODate, gymDayOf, gymDayRange, todayISO } from "@/lib/dates";
import { expensesByMonth } from "@/lib/expenses";

export const REPORT_MONTHS = 12;
export const PEAK_DAYS = 90;
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

export function hourLabel(h: number, short = true) {
  const suffix = h < 12 ? (short ? "a" : " am") : short ? "p" : " pm";
  const n = h % 12 === 0 ? 12 : h % 12;
  return `${n}${suffix}`;
}

/**
 * Reports for the last 12 months (this month included):
 * - collections per month (reversed payments left out)
 * - new members (by join date) and lost members per month. A member counts as lost in the month
 *   their plan ended, if that end date has passed and they have not started another plan since.
 * - plan popularity: plans sold that started in the window, with money billed (price less discount)
 * - peak hours and busiest weekdays from check-ins in the last 90 days, in gym time
 */
export async function getReport(gymId: string) {
  const todayIso = todayISO();
  const today = fromISODate(todayIso);
  const thisMonth = todayIso.slice(0, 7);
  const months = Array.from({ length: REPORT_MONTHS }, (_, i) => shiftMonth(thisMonth, i - (REPORT_MONTHS - 1)));
  const firstDay = fromISODate(`${months[0]}-01`);

  const [payments, joined, sold, visits, spent] = await Promise.all([
    db.payment.findMany({
      where: { gymId, reversedAt: null, paidAt: { gte: gymDayRange(`${months[0]}-01`).start } },
      select: { paidAt: true, amountPaise: true },
    }),
    db.member.findMany({ where: { gymId, joinedOn: { gte: firstDay } }, select: { joinedOn: true } }),
    db.membership.findMany({
      where: { gymId, startDate: { gte: firstDay } },
      select: { planName: true, pricePaise: true, discountPaise: true },
    }),
    db.attendance.findMany({
      where: { gymId, checkInAt: { gte: gymDayRange(addDays(todayIso, -(PEAK_DAYS - 1))).start } },
      select: { checkInAt: true },
    }),
    expensesByMonth(gymId, months[0]),
  ]);

  // Lost members: plans that ended in the window (and before today) with no later plan for that member.
  const ended = await db.membership.findMany({
    where: { gymId, endDate: { gte: firstDay, lt: today } },
    select: { memberId: true, endDate: true },
  });
  const lostByMonth = new Map<string, Set<string>>();
  if (ended.length > 0) {
    const all = await db.membership.findMany({
      where: { gymId, memberId: { in: [...new Set(ended.map((e) => e.memberId))] } },
      select: { memberId: true, startDate: true, endDate: true },
    });
    const lastEnd = new Map<string, Date>();
    for (const m of all) {
      const prev = lastEnd.get(m.memberId);
      if (!prev || m.endDate > prev) lastEnd.set(m.memberId, m.endDate);
    }
    for (const e of ended) {
      // Only the member's last plan counts, so a renewal is never a loss.
      if (lastEnd.get(e.memberId)!.getTime() !== e.endDate.getTime()) continue;
      const month = e.endDate.toISOString().slice(0, 7);
      if (!lostByMonth.has(month)) lostByMonth.set(month, new Set());
      lostByMonth.get(month)!.add(e.memberId);
    }
  }

  const collected = new Map(months.map((m) => [m, 0]));
  for (const p of payments) {
    const m = gymDayOf(p.paidAt).slice(0, 7);
    if (collected.has(m)) collected.set(m, collected.get(m)! + p.amountPaise);
  }
  const newCount = new Map(months.map((m) => [m, 0]));
  for (const j of joined) {
    const m = j.joinedOn.toISOString().slice(0, 7);
    if (newCount.has(m)) newCount.set(m, newCount.get(m)! + 1);
  }

  const plans = new Map<string, { sold: number; billedPaise: number }>();
  for (const s of sold) {
    const p = plans.get(s.planName) ?? { sold: 0, billedPaise: 0 };
    p.sold += 1;
    p.billedPaise += s.pricePaise - s.discountPaise;
    plans.set(s.planName, p);
  }

  const byHour = new Map<number, number>();
  const byWeekday = Array(7).fill(0) as number[];
  for (const v of visits) {
    const local = new Date(v.checkInAt.getTime() + 330 * 60_000);
    byHour.set(local.getUTCHours(), (byHour.get(local.getUTCHours()) ?? 0) + 1);
    byWeekday[(local.getUTCDay() + 6) % 7] += 1; // Monday first
  }
  const firstHour = Math.min(5, ...byHour.keys());
  const lastHour = Math.max(22, ...byHour.keys());

  const monthly = months.map((month) => {
    const fresh = newCount.get(month)!;
    const lost = lostByMonth.get(month)?.size ?? 0;
    const spentPaise = spent.get(month) ?? 0;
    return { month, collectedPaise: collected.get(month)!, spentPaise, profitPaise: collected.get(month)! - spentPaise, newMembers: fresh, lostMembers: lost, net: fresh - lost };
  });

  return {
    months: monthly,
    totals: {
      collectedPaise: monthly.reduce((s, m) => s + m.collectedPaise, 0),
      profitPaise: monthly.reduce((s, m) => s + m.profitPaise, 0),
      newMembers: monthly.reduce((s, m) => s + m.newMembers, 0),
      lostMembers: monthly.reduce((s, m) => s + m.lostMembers, 0),
      checkIns: visits.length,
    },
    plans: [...plans.entries()]
      .map(([name, p]) => ({ name, ...p }))
      .sort((a, b) => b.sold - a.sold || b.billedPaise - a.billedPaise || a.name.localeCompare(b.name)),
    hours: Array.from({ length: lastHour - firstHour + 1 }, (_, i) => ({ hour: firstHour + i, count: byHour.get(firstHour + i) ?? 0 })),
    weekdays: WEEKDAYS.map((day, i) => ({ day, count: byWeekday[i] })),
  };
}

export type Report = Awaited<ReturnType<typeof getReport>>;

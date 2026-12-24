import "server-only";
import { db } from "@/lib/db";
import { addDays, fromISODate, gymDayOf, gymDayRange, todayISO, toISODate } from "@/lib/dates";
import { membersWithDues } from "@/lib/payments";

export async function getDashboard(gymId: string) {
  const todayIso = todayISO();
  const today = fromISODate(todayIso);
  const in7 = new Date(today.getTime() + 7 * 86_400_000);
  const monthStart = fromISODate(`${todayIso.slice(0, 7)}-01`);
  // Gym day boundaries in India time (UTC+5:30).
  const dayStart = new Date(today.getTime() - 330 * 60_000);
  const dayEnd = new Date(dayStart.getTime() + 86_400_000);

  // Latest membership per member, to know who is current, expiring or expired.
  const latest = await db.membership.findMany({
    where: { gymId, member: { status: { not: "INACTIVE" } } },
    orderBy: [{ memberId: "asc" }, { endDate: "desc" }],
    distinct: ["memberId"],
    select: { memberId: true, endDate: true, planName: true, frozenOn: true, member: { select: { fullName: true, phone: true } } },
  });

  const expiring = latest
    .filter((m) => !m.frozenOn && m.endDate >= today && m.endDate <= in7)
    .sort((a, b) => a.endDate.getTime() - b.endDate.getTime());
  const expired = latest.filter((m) => !m.frozenOn && m.endDate < today);

  const prevMonthStart = fromISODate(shiftMonth(todayIso.slice(0, 7), -1) + "-01");
  const sixMonthsAgo = shiftMonth(todayIso.slice(0, 7), -5);
  const visitsFrom = gymDayRange(addDays(todayIso, -29)).start;
  const yesterday = gymDayRange(addDays(todayIso, -1));
  const endedFrom = fromISODate(addDays(todayIso, -30));

  const [newLastMonth, checkInsYesterday, recentPayments, recentVisits, ended] = await Promise.all([
    db.member.count({ where: { gymId, joinedOn: { gte: prevMonthStart, lt: monthStart } } }),
    db.attendance.count({ where: { gymId, checkInAt: { gte: yesterday.start, lt: yesterday.end } } }),
    db.payment.findMany({
      where: { gymId, reversedAt: null, paidAt: { gte: gymDayRange(`${sixMonthsAgo}-01`).start } },
      select: { paidAt: true, amountPaise: true },
    }),
    db.attendance.findMany({ where: { gymId, checkInAt: { gte: visitsFrom } }, select: { checkInAt: true } }),
    // Plans that ended in the last 30 days, to see how many were renewed.
    db.membership.findMany({
      where: { gymId, endDate: { gte: endedFrom, lt: today } },
      select: { memberId: true, startDate: true },
    }),
  ]);

  // Collections per month for the last six months, oldest first.
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(todayIso.slice(0, 7), i - 5));
  const byMonth = new Map(months.map((m) => [m, 0]));
  for (const p of recentPayments) {
    const m = gymDayOf(p.paidAt).slice(0, 7);
    if (byMonth.has(m)) byMonth.set(m, byMonth.get(m)! + p.amountPaise);
  }

  // Check-ins per day (last 14 days) and per hour of day (last 30 days), in gym time.
  const days = Array.from({ length: 14 }, (_, i) => addDays(todayIso, i - 13));
  const byDay = new Map(days.map((d) => [d, 0]));
  const byHour = new Map<number, number>();
  for (const v of recentVisits) {
    const day = gymDayOf(v.checkInAt);
    if (byDay.has(day)) byDay.set(day, byDay.get(day)! + 1);
    const hour = new Date(v.checkInAt.getTime() + 330 * 60_000).getUTCHours();
    byHour.set(hour, (byHour.get(hour) ?? 0) + 1);
  }
  const firstHour = Math.min(5, ...byHour.keys());
  const lastHour = Math.max(22, ...byHour.keys());
  const hours = Array.from({ length: lastHour - firstHour + 1 }, (_, i) => firstHour + i);

  // Renewal rate: of the plans that ended in the last 30 days, how many have a later plan.
  let renewed = 0;
  if (ended.length > 0) {
    const later = await db.membership.findMany({
      where: { gymId, memberId: { in: [...new Set(ended.map((e) => e.memberId))] } },
      select: { memberId: true, startDate: true },
    });
    for (const e of ended) {
      if (later.some((l) => l.memberId === e.memberId && l.startDate > e.startDate)) renewed++;
    }
  }

  const [activeMembers, newThisMonth, checkInsToday, collected, recent, dues] = await Promise.all([
    db.member.count({ where: { gymId, status: "ACTIVE" } }),
    db.member.count({ where: { gymId, joinedOn: { gte: monthStart } } }),
    db.attendance.count({ where: { gymId, checkInAt: { gte: dayStart, lt: dayEnd } } }),
    db.payment.aggregate({
      where: { gymId, reversedAt: null, paidAt: { gte: new Date(monthStart.getTime() - 330 * 60_000) } },
      _sum: { amountPaise: true },
    }),
    db.member.findMany({
      where: { gymId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, fullName: true, joinedOn: true, status: true },
    }),
    membersWithDues(gymId),
  ]);

  return {
    newLastMonth,
    checkInsYesterday,
    collectionsByMonth: months.map((m) => ({ month: m, paise: byMonth.get(m)! })),
    checkInsByDay: days.map((d) => ({ day: d, count: byDay.get(d)! })),
    checkInsByHour: hours.map((h) => ({ hour: h, count: byHour.get(h) ?? 0 })),
    visitsLast30: recentVisits.length,
    renewals: { ended: ended.length, renewed },
    activeMembers,
    newThisMonth,
    checkInsToday,
    collectedThisMonthPaise: collected._sum.amountPaise ?? 0,
    duesPaise: dues.reduce((s, d) => s + d.duePaise, 0),
    duesCount: dues.length,
    expiringCount: expiring.length,
    expiredCount: expired.length,
    expiring: expiring.slice(0, 6).map((m) => ({
      memberId: m.memberId,
      fullName: m.member.fullName,
      phone: m.member.phone,
      planName: m.planName,
      endDate: toISODate(m.endDate),
    })),
    recent: recent.map((m) => ({ ...m, joinedOn: toISODate(m.joinedOn) })),
  };
}

function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

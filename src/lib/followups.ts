import "server-only";
import { db } from "@/lib/db";
import { addDays, formatDate, fromISODate, todayISO, toISODate } from "@/lib/dates";
import { membersWithDues } from "@/lib/payments";

export type FollowUpKind = "expiring" | "expired" | "dues" | "absent";

export type FollowUp = {
  kind: FollowUpKind;
  memberId: string;
  fullName: string;
  phone: string | null;
  detail: string;
  message: string;
  contactedToday: boolean;
};

const IST_MS = 330 * 60_000;
const ABSENT_DAYS = 10;
const EXPIRED_LOOKBACK_DAYS = 60;

function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);
}

/** Everyone the gym should contact today, grouped by reason. Inactive members are left out. */
export async function getFollowUps(gymId: string, gymName: string) {
  const today = todayISO();
  const todayDate = fromISODate(today);
  const startOfTodayIst = new Date(todayDate.getTime() - IST_MS);
  const in7 = fromISODate(addDays(today, 7));
  const lookback = fromISODate(addDays(today, -EXPIRED_LOOKBACK_DAYS));
  const absentSince = new Date(fromISODate(addDays(today, -ABSENT_DAYS)).getTime() - IST_MS);

  const [members, latest, dues, lastVisits] = await Promise.all([
    db.member.findMany({
      where: { gymId, status: { not: "INACTIVE" } },
      select: { id: true, fullName: true, phone: true, joinedOn: true, lastFollowUpAt: true },
    }),
    db.membership.findMany({
      where: { gymId },
      orderBy: [{ memberId: "asc" }, { endDate: "desc" }],
      distinct: ["memberId"],
      select: { memberId: true, endDate: true, planName: true, frozenOn: true },
    }),
    membersWithDues(gymId),
    db.attendance.groupBy({ by: ["memberId"], where: { gymId }, _max: { checkInAt: true } }),
  ]);

  const byId = new Map(members.map((m) => [m.id, m]));
  const latestBy = new Map(latest.map((l) => [l.memberId, l]));
  const lastVisitBy = new Map(lastVisits.map((v) => [v.memberId, v._max.checkInAt]));
  const make = (kind: FollowUpKind, memberId: string, detail: string, message: string): FollowUp | null => {
    const m = byId.get(memberId);
    if (!m) return null;
    return {
      kind,
      memberId,
      fullName: m.fullName,
      phone: m.phone,
      detail,
      message,
      contactedToday: !!m.lastFollowUpAt && m.lastFollowUpAt >= startOfTodayIst,
    };
  };

  const expiring: FollowUp[] = [];
  const expired: FollowUp[] = [];
  for (const l of latest) {
    const m = byId.get(l.memberId);
    // A frozen plan is paused: it is not running out and the member is expected to stay away.
    if (!m || l.frozenOn) continue;
    const end = toISODate(l.endDate);
    const first = m.fullName.split(" ")[0];
    if (l.endDate >= todayDate && l.endDate <= in7) {
      const days = Math.round((l.endDate.getTime() - todayDate.getTime()) / 86_400_000);
      const when = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
      const f = make(
        "expiring",
        l.memberId,
        `${l.planName} ends ${when} (${formatDate(end)})`,
        `Hi ${first}, your ${l.planName} membership at ${gymName} ends on ${formatDate(end)}. Renew now to keep training without a break.`,
      );
      if (f) expiring.push(f);
    } else if (l.endDate < todayDate && l.endDate >= lookback) {
      const f = make(
        "expired",
        l.memberId,
        `${l.planName} ended ${formatDate(end)}`,
        `Hi ${first}, your ${l.planName} membership at ${gymName} ended on ${formatDate(end)}. We miss you! Renew today and get back on track.`,
      );
      if (f) expired.push(f);
    }
  }

  const duesList = dues
    .map((d) =>
      make(
        "dues",
        d.memberId,
        `${rupees(d.duePaise)} pending`,
        `Hi ${d.member.fullName.split(" ")[0]}, a payment of ${rupees(d.duePaise)} is pending at ${gymName}. Please clear it on your next visit.`,
      ),
    )
    .filter((f): f is FollowUp => !!f);

  // Absent: members with a current plan who haven't checked in for 10 days (or ever, if they joined 10+ days ago).
  const absent: FollowUp[] = [];
  for (const m of members) {
    const plan = latestBy.get(m.id);
    if (!plan || plan.endDate < todayDate || plan.frozenOn) continue;
    const last = lastVisitBy.get(m.id) ?? null;
    if (last ? last >= absentSince : m.joinedOn > fromISODate(addDays(today, -ABSENT_DAYS))) continue;
    const days = last
      ? Math.floor((todayDate.getTime() - fromISODate(toISODate(new Date(last.getTime() + IST_MS))).getTime()) / 86_400_000)
      : Math.floor((todayDate.getTime() - m.joinedOn.getTime()) / 86_400_000);
    const f = make(
      "absent",
      m.id,
      last ? `Last visit ${days} days ago` : `No visits since joining ${days} days ago`,
      `Hi ${m.fullName.split(" ")[0]}, we haven't seen you at ${gymName} for ${days} days. Everything okay? See you soon!`,
    );
    if (f) absent.push(f);
  }

  // People not yet contacted today come first.
  const order = (list: FollowUp[]) => list.sort((a, b) => Number(a.contactedToday) - Number(b.contactedToday) || a.fullName.localeCompare(b.fullName));
  return {
    expiring: order(expiring),
    expired: order(expired),
    dues: order(duesList),
    absent: order(absent),
  };
}

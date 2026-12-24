import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { DEV_AUTH } from "@/lib/auth/dev";
import { db } from "@/lib/db";
import { gymDayRange, todayISO } from "@/lib/dates";

/**
 * Platform admins are listed by email in TALLYO_ADMIN_EMAILS (comma separated).
 * With the development test sign-in on, the test admin account is included.
 */
export function isPlatformAdmin(email: string): boolean {
  const list = (process.env.TALLYO_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (DEV_AUTH) list.push("admin@tallyo.test");
  return !!email && list.includes(email.toLowerCase());
}

/** For admin pages and actions: the signed-in platform admin, or a 404 for everyone else. */
export async function requireAdmin() {
  // Imported here to avoid a cycle (gym.ts imports isPlatformAdmin from this file).
  const { getCurrentUser } = await import("@/lib/gym");
  const user = await getCurrentUser();
  if (!isPlatformAdmin(user.email)) notFound();
  return user;
}

export type PlanLabel = "Trial" | string;

/** The plan a gym is on right now, for admin lists: "Trial" while the trial runs, else the tier id. */
export function planOf(g: { tierId: string; trialEndsAt: Date | null }, now = Date.now()): PlanLabel {
  return g.tierId !== "PRO" && g.trialEndsAt && g.trialEndsAt.getTime() > now ? "Trial" : g.tierId;
}

/** Every gym with its owner and headline numbers. Totals only: no member details. */
export async function getPlatformOverview(q = "") {
  // Reads the current date, so wait for the request first (it must never be prerendered).
  await connection();
  const monthStart = gymDayRange(`${todayISO().slice(0, 7)}-01`).start;
  const where = q ? { name: { contains: q, mode: "insensitive" as const } } : {};
  const [gyms, active, lastVisit, lastPayment, totals] = await Promise.all([
    db.gym.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        address: true,
        createdAt: true,
        tierId: true,
        trialEndsAt: true,
        users: { select: { role: true, name: true, email: true } },
        _count: { select: { members: true } },
      },
    }),
    db.member.groupBy({ by: ["gymId"], where: { status: "ACTIVE" }, _count: { _all: true } }),
    db.attendance.groupBy({ by: ["gymId"], _max: { checkInAt: true } }),
    db.payment.groupBy({ by: ["gymId"], where: { reversedAt: null }, _max: { paidAt: true } }),
    Promise.all([
      db.gym.count(),
      db.member.count(),
      db.member.count({ where: { status: "ACTIVE" } }),
      db.gym.count({ where: { createdAt: { gte: monthStart } } }),
      db.payment.aggregate({ where: { reversedAt: null, paidAt: { gte: monthStart } }, _sum: { amountPaise: true } }),
    ]),
  ]);

  const activeBy = new Map(active.map((a) => [a.gymId, a._count._all]));
  const visitBy = new Map(lastVisit.map((v) => [v.gymId, v._max.checkInAt]));
  const payBy = new Map(lastPayment.map((p) => [p.gymId, p._max.paidAt]));

  return {
    totals: {
      gyms: totals[0],
      members: totals[1],
      activeMembers: totals[2],
      newGymsThisMonth: totals[3],
      collectedThisMonthPaise: totals[4]._sum.amountPaise ?? 0,
    },
    gyms: gyms.map((g) => {
      const owner = g.users.find((u) => u.role === "OWNER");
      const dates = [visitBy.get(g.id), payBy.get(g.id)].filter((d): d is Date => !!d);
      return {
        id: g.id,
        name: g.name,
        address: g.address,
        createdAt: g.createdAt,
        plan: planOf(g),
        ownerName: owner?.name || "Owner",
        ownerEmail: owner?.email || "",
        team: g.users.length,
        members: g._count.members,
        activeMembers: activeBy.get(g.id) ?? 0,
        lastActivity: dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : null,
      };
    }),
  };
}

const MONTHS = 6;

/** Numbers for the admin overview: accounts, gyms by plan, sign-ups per month. */
export async function getAdminOverview() {
  await connection();
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1), 1));
  const [teamUsers, memberLogins, gyms, members] = await Promise.all([
    db.gymUser.findMany({ distinct: ["userId"], select: { userId: true } }),
    db.member.findMany({ where: { userId: { not: null } }, select: { userId: true } }),
    db.gym.findMany({ select: { tierId: true, trialEndsAt: true, createdAt: true } }),
    db.member.findMany({ where: { createdAt: { gte: from } }, select: { createdAt: true } }),
  ]);
  const accounts = new Set([...teamUsers.map((u) => u.userId), ...memberLogins.map((m) => m.userId!)]);
  const plans = new Map<string, number>();
  for (const g of gyms) plans.set(planOf(g), (plans.get(planOf(g)) ?? 0) + 1);

  const months = Array.from({ length: MONTHS }, (_, i) => {
    const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1));
    return { month: d.toISOString().slice(0, 7), gyms: 0, members: 0 };
  });
  const bump = (date: Date, key: "gyms" | "members") => {
    const m = months.find((x) => x.month === date.toISOString().slice(0, 7));
    if (m) m[key] += 1;
  };
  for (const g of gyms) bump(g.createdAt, "gyms");
  for (const m of members) bump(m.createdAt, "members");

  return {
    accounts: accounts.size,
    teamAccounts: teamUsers.length,
    memberLogins: memberLogins.length,
    plans: [...plans.entries()].map(([plan, count]) => ({ plan, count })).sort((a, b) => b.count - a.count),
    months,
  };
}

/**
 * An account that already exists, by email: someone on a gym team, a member who signed in,
 * or (with test sign-in on) a test account. null when nobody with that email has signed in yet.
 */
export async function findAccountByEmail(email: string): Promise<{ userId: string; name: string } | null> {
  const e = email.trim().toLowerCase();
  if (DEV_AUTH) {
    const { DEV_USERS } = await import("@/lib/auth/dev");
    const dev = DEV_USERS.find((u) => u.email === e);
    if (dev) return { userId: dev.id, name: dev.name };
  }
  const team = await db.gymUser.findFirst({ where: { email: e }, select: { userId: true, name: true } });
  if (team) return { userId: team.userId, name: team.name };
  const member = await db.member.findFirst({ where: { email: e, userId: { not: null } }, select: { userId: true, fullName: true } });
  return member?.userId ? { userId: member.userId, name: member.fullName } : null;
}

/** One gym with everything an admin needs: plan, team, owner invitations, plans, members and money. */
export async function getAdminGym(gymId: string, memberQuery = "") {
  await connection();
  const monthStart = gymDayRange(`${todayISO().slice(0, 7)}-01`).start;
  const memberWhere = {
    gymId,
    ...(memberQuery ? { OR: [{ fullName: { contains: memberQuery, mode: "insensitive" as const } }, { phone: { contains: memberQuery } }] } : {}),
  };
  const [gym, members, memberCount, activeCount, allTime, thisMonth, invites] = await Promise.all([
    db.gym.findUnique({
      where: { id: gymId },
      include: {
        users: { orderBy: { createdAt: "asc" } },
        plans: { orderBy: [{ isActive: "desc" }, { durationDays: "asc" }], select: { id: true, name: true, durationDays: true, pricePaise: true, isActive: true } },
      },
    }),
    db.member.findMany({ where: memberWhere, orderBy: { fullName: "asc" }, take: 100, select: { id: true, fullName: true, phone: true, status: true, joinedOn: true, userId: true } }),
    db.member.count({ where: { gymId } }),
    db.member.count({ where: { gymId, status: "ACTIVE" } }),
    db.payment.aggregate({ where: { gymId, reversedAt: null }, _sum: { amountPaise: true } }),
    db.payment.aggregate({ where: { gymId, reversedAt: null, paidAt: { gte: monthStart } }, _sum: { amountPaise: true } }),
    db.invite.findMany({ where: { gymId }, orderBy: { createdAt: "asc" } }),
  ]);
  if (!gym) return null;
  return {
    gym,
    plan: planOf(gym),
    members,
    memberCount,
    activeCount,
    collectedPaise: allTime._sum.amountPaise ?? 0,
    collectedThisMonthPaise: thisMonth._sum.amountPaise ?? 0,
    invites,
  };
}

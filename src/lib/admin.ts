import "server-only";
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

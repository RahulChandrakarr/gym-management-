import "server-only";
import { db } from "@/lib/db";

export async function listPlans(gymId: string, opts: { activeOnly?: boolean } = {}) {
  const plans = await db.membershipPlan.findMany({
    where: { gymId, ...(opts.activeOnly && { isActive: true }) },
    orderBy: [{ isActive: "desc" }, { durationDays: "asc" }, { name: "asc" }],
    include: { _count: { select: { memberships: true } } },
  });
  return plans.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    durationDays: p.durationDays,
    pricePaise: p.pricePaise,
    isActive: p.isActive,
    timesSold: p._count.memberships,
  }));
}

export function getPlan(gymId: string, id: string) {
  return db.membershipPlan.findFirst({ where: { id, gymId } });
}

export function durationLabel(days: number) {
  if (days % 365 === 0) return days === 365 ? "1 year" : `${days / 365} years`;
  if (days % 30 === 0) return days === 30 ? "1 month" : `${days / 30} months`;
  if (days % 7 === 0) return days === 7 ? "1 week" : `${days / 7} weeks`;
  return days === 1 ? "1 day" : `${days} days`;
}

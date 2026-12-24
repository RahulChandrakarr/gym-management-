import "server-only";
import type { LeadStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fromISODate, todayISO, toISODate } from "@/lib/dates";
import { LEAD_STAGES } from "@/lib/lead-options";

export type LeadItem = {
  id: string;
  name: string;
  phone: string | null;
  source: string;
  interest: string | null;
  status: LeadStatus;
  followUpOn: string | null;
  memberId: string | null;
  createdAt: Date;
  createdByName: string;
};

/** Leads for a stage (or all open ones), plus counts per stage and the leads due for a call today or earlier. */
export async function listLeads(gymId: string, stage: LeadStatus | "OPEN") {
  const open: LeadStatus[] = ["NEW", "CONTACTED", "TRIAL"];
  const [rows, grouped, due] = await Promise.all([
    db.lead.findMany({
      where: { gymId, status: stage === "OPEN" ? { in: open } : stage },
      // Soonest follow-up first; leads with no date after, newest first.
      orderBy: [{ followUpOn: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }],
      take: 300,
    }),
    db.lead.groupBy({ by: ["status"], where: { gymId }, _count: { _all: true } }),
    dueLeads(gymId),
  ]);
  const counts = Object.fromEntries(LEAD_STAGES.map((s) => [s.value, 0])) as Record<LeadStatus, number>;
  for (const g of grouped) counts[g.status] = g._count._all;
  return {
    leads: rows.map(toItem),
    counts,
    open: counts.NEW + counts.CONTACTED + counts.TRIAL,
    due,
  };
}

function toItem(l: Awaited<ReturnType<typeof db.lead.findMany>>[number]): LeadItem {
  return {
    id: l.id,
    name: l.name,
    phone: l.phone,
    source: l.source,
    interest: l.interest,
    status: l.status,
    followUpOn: l.followUpOn ? toISODate(l.followUpOn) : null,
    memberId: l.memberId,
    createdAt: l.createdAt,
    createdByName: l.createdByName,
  };
}

/** Open leads whose follow-up date is today or earlier, oldest first. */
export async function dueLeads(gymId: string) {
  const rows = await db.lead.findMany({
    where: { gymId, status: { in: ["NEW", "CONTACTED", "TRIAL"] }, followUpOn: { lte: fromISODate(todayISO()) } },
    orderBy: [{ followUpOn: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, phone: true, followUpOn: true, status: true },
  });
  return rows.map((d) => ({ ...d, followUpOn: toISODate(d.followUpOn!) }));
}

/** The enquiry a member came from, for their profile. */
export async function leadForMember(gymId: string, memberId: string) {
  const lead = await db.lead.findFirst({ where: { gymId, memberId }, select: { source: true, createdAt: true } });
  return lead;
}

export function leadMessage(name: string, gymName: string, status: LeadStatus) {
  const first = name.split(" ")[0];
  return status === "TRIAL"
    ? `Hi ${first}, hope you enjoyed your trial at ${gymName}! Shall we get your membership started?`
    : `Hi ${first}, thanks for asking about ${gymName}. When would you like to come in for a free trial?`;
}

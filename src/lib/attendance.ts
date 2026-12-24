import "server-only";
import { db } from "@/lib/db";
import { fromISODate, gymDayRange } from "@/lib/dates";

export type Seat = {
  id: string;
  fullName: string;
  present: boolean;
  /** The member's latest plan ended before this day (or they never had one). */
  noPlan: boolean;
};

/**
 * Everyone expected at the gym on a day: active members, plus anyone already marked
 * present that day (so a past record never disappears from the grid).
 */
export async function getRoster(gymId: string, day: string): Promise<Seat[]> {
  const { start, end } = gymDayRange(day);
  const dayDate = fromISODate(day);
  const members = await db.member.findMany({
    where: {
      gymId,
      OR: [{ status: "ACTIVE" }, { attendance: { some: { checkInAt: { gte: start, lt: end } } } }],
    },
    orderBy: { fullName: "asc" },
    select: {
      id: true,
      fullName: true,
      attendance: { where: { checkInAt: { gte: start, lt: end } }, select: { id: true }, take: 1 },
      memberships: { orderBy: { endDate: "desc" }, select: { endDate: true, startDate: true }, take: 1 },
    },
  });
  return members.map((m) => {
    const plan = m.memberships[0];
    return {
      id: m.id,
      fullName: m.fullName,
      present: m.attendance.length > 0,
      noPlan: !plan || plan.endDate < dayDate,
    };
  });
}

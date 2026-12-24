"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { gymDayRange, isISODate, todayISO } from "@/lib/dates";
import { canMarkAttendance, getGymContext } from "@/lib/gym";

export type ToggleResult = { ok: true } | { ok: false; error: string };

/** Marks a member present (one visit for the day) or absent (removes that day's visits). */
export async function setAttendance(memberId: string, day: string, present: boolean): Promise<ToggleResult> {
  const { gym, role } = await getGymContext();
  if (!canMarkAttendance(role)) return { ok: false, error: "You can't mark attendance." };
  const today = todayISO();
  if (!isISODate(day) || day > today) return { ok: false, error: "Pick today or an earlier day." };

  const member = await db.member.findFirst({ where: { id: memberId, gymId: gym.id }, select: { id: true } });
  if (!member) return { ok: false, error: "Member not found." };

  const { start, end } = gymDayRange(day);
  const sameDay = { gymId: gym.id, memberId, checkInAt: { gte: start, lt: end } };
  if (present) {
    const existing = await db.attendance.findFirst({ where: sameDay, select: { id: true } });
    if (!existing) {
      // Past days get a nominal 7 am check-in; today uses the real time.
      const checkInAt = day === today ? new Date() : new Date(start.getTime() + 7 * 3_600_000);
      await db.attendance.create({ data: { gymId: gym.id, memberId, checkInAt } });
    }
  } else {
    await db.attendance.deleteMany({ where: sameDay });
  }

  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  revalidatePath("/follow-ups");
  revalidatePath(`/members/${memberId}`);
  return { ok: true };
}

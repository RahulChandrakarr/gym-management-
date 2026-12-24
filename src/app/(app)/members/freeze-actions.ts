"use server";

import { featureError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { addDays, fromISODate, isISODate, todayISO, toISODate } from "@/lib/dates";
import { canManageMembers, getGymContext } from "@/lib/gym";

export type FreezeState = { error?: string } | null;

function revalidateAll(memberId: string) {
  for (const path of [`/members/${memberId}`, "/members", "/follow-ups", "/dashboard", "/attendance", "/me"]) revalidatePath(path);
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** Pauses the member's current plan from a day in the plan (today or earlier). */
export async function freezeMembership(membershipId: string, _: FreezeState, formData: FormData): Promise<FreezeState> {
  const { gym, role } = await getGymContext();
  if (!canManageMembers(role)) return { error: "Your role can't freeze memberships." };
  const locked = await featureError(gym.id, "freeze");
  if (locked) return { error: locked };
  const from = String(formData.get("from") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  const today = todayISO();
  const m = await db.membership.findFirst({ where: { id: membershipId, gymId: gym.id } });
  if (!m) return { error: "This membership no longer exists." };
  const start = toISODate(m.startDate);
  const end = toISODate(m.endDate);
  if (m.frozenOn) return { error: "This plan is already frozen." };
  if (start > today || end < today) return { error: "Only a plan that is running today can be frozen." };
  if (!isISODate(from) || from > today || from < start) return { error: `Choose a day from ${start} to today.` };
  if (reason.length > 200) return { error: "Keep the reason under 200 characters." };
  const later = await db.membership.count({ where: { gymId: gym.id, memberId: m.memberId, startDate: { gt: m.endDate } } });
  if (later > 0) return { error: "This member already has a renewal after this plan. Freeze is only for the newest plan." };
  await db.membership.update({ where: { id: m.id }, data: { frozenOn: fromISODate(from), freezeReason: reason || null } });
  revalidateAll(m.memberId);
  return null;
}

/** Ends the pause today and moves the plan's end date out by the days it was frozen. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function resumeMembership(membershipId: string, _state: FreezeState): Promise<FreezeState> {
  const { gym, role, user } = await getGymContext();
  if (!canManageMembers(role)) return { error: "Your role can't resume memberships." };
  const m = await db.membership.findFirst({ where: { id: membershipId, gymId: gym.id } });
  if (!m?.frozenOn) return { error: "This plan is not frozen." };
  const today = todayISO();
  const from = toISODate(m.frozenOn);
  const days = Math.max(0, daysBetween(from, today));
  await db.$transaction(async (tx) => {
    // Guarded by frozenOn so a double submit cannot extend the plan twice.
    const { count } = await tx.membership.updateMany({
      where: { id: m.id, gymId: gym.id, frozenOn: m.frozenOn },
      data: { frozenOn: null, freezeReason: null, endDate: fromISODate(addDays(toISODate(m.endDate), days)) },
    });
    if (count === 0) return;
    await tx.membershipFreeze.create({
      data: { gymId: gym.id, membershipId: m.id, startDate: m.frozenOn!, endDate: fromISODate(today), days, reason: m.freezeReason, createdByName: user.name },
    });
  });
  revalidateAll(m.memberId);
  return null;
}

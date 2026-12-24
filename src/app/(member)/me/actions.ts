"use server";

import { featureError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/gym";
import { parseSession, type SessionState } from "@/lib/training";
import { addWeight, parseWeight } from "@/lib/weight";
import type { WeightState } from "@/lib/weight-types";

/** Connects the signed-in person to the member record their gym made with their email. */
export async function claimMembership(memberId: string) {
  const user = await getCurrentUser();
  // Only an unclaimed record with the same email can be taken.
  const target = await db.member.findFirst({
    where: { id: memberId, userId: null, email: { equals: user.email, mode: "insensitive" } },
    select: { id: true },
  });
  if (target) {
    // One account follows one membership: connecting a new one (say, after changing gyms) releases the old one.
    await db.$transaction([
      db.member.updateMany({ where: { userId: user.id }, data: { userId: null } }),
      db.member.update({ where: { id: target.id }, data: { userId: user.id } }),
    ]);
  }
  revalidatePath("/", "layout");
  redirect("/me");
}

/** A member logs their own workout. */
export async function logMyWorkout(_: SessionState, formData: FormData): Promise<SessionState> {
  const user = await getCurrentUser();
  const member = await db.member.findUnique({ where: { userId: user.id }, select: { id: true, gymId: true, fullName: true } });
  if (!member) return { error: "Connect your membership first." };
  const locked = (await featureError(member.gymId, "memberApp")) ?? (await featureError(member.gymId, "training"));
  if (locked) return { error: locked };
  const parsed = await parseSession(member.gymId, formData);
  if ("state" in parsed) return parsed.state;
  await db.trainingSession.create({ data: { ...parsed.data, gymId: member.gymId, memberId: member.id, loggedByName: member.fullName } });
  revalidatePath("/me");
  revalidatePath(`/members/${member.id}`);
  return { savedAt: Date.now() };
}

/** A member logs their own weight. The gym sees it on the member's profile. */
export async function logMyWeight(_: WeightState, formData: FormData): Promise<WeightState> {
  const user = await getCurrentUser();
  const member = await db.member.findUnique({ where: { userId: user.id }, select: { id: true, gymId: true, fullName: true } });
  if (!member) return { error: "Connect your membership first." };
  const locked = (await featureError(member.gymId, "memberApp")) ?? (await featureError(member.gymId, "training"));
  if (locked) return { error: locked };
  const parsed = parseWeight(formData);
  if ("state" in parsed) return parsed.state;
  await addWeight(member.gymId, member.id, parsed.data, member.fullName);
  revalidatePath("/me");
  revalidatePath(`/members/${member.id}`);
  return { savedAt: Date.now() };
}

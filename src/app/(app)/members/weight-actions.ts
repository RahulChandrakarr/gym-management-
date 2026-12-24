"use server";

import { featureError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { canLogTraining, getGymContext } from "@/lib/gym";
import { addWeight, parseWeight, syncCurrentWeight } from "@/lib/weight";
import type { WeightState } from "@/lib/weight-types";

function revalidateMember(memberId: string) {
  revalidatePath(`/members/${memberId}`);
  revalidatePath("/me");
}

/** Owner, staff and trainers can log weight, like training. */
export async function logWeight(memberId: string, _: WeightState, formData: FormData): Promise<WeightState> {
  const { gym, role, user } = await getGymContext();
  if (!canLogTraining(role)) return { error: "Your role can't log weight." };
  const locked = await featureError(gym.id, "training");
  if (locked) return { error: locked };
  const member = await db.member.findFirst({ where: { id: memberId, gymId: gym.id }, select: { id: true } });
  if (!member) return { error: "This member no longer exists." };
  const parsed = parseWeight(formData);
  if ("state" in parsed) return parsed.state;
  await addWeight(gym.id, memberId, parsed.data, user.name);
  revalidateMember(memberId);
  return { savedAt: Date.now() };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteWeight(logId: string, _state: { error?: string } | null): Promise<{ error?: string } | null> {
  const { gym, role } = await getGymContext();
  if (!canLogTraining(role)) return { error: "Your role can't delete weight entries." };
  const log = await db.weightLog.findFirst({ where: { id: logId, gymId: gym.id }, select: { memberId: true } });
  if (!log) return null;
  await db.weightLog.delete({ where: { id: logId } });
  await syncCurrentWeight(gym.id, log.memberId);
  revalidateMember(log.memberId);
  return null;
}

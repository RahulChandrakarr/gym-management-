"use server";

import { featureError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { canFollowUp, getGymContext } from "@/lib/gym";

export async function markFollowedUp(memberId: string) {
  const { gym, role } = await getGymContext();
  if (!canFollowUp(role)) return;
  if (await featureError(gym.id, "followups")) return;
  await db.member.updateMany({ where: { id: memberId, gymId: gym.id }, data: { lastFollowUpAt: new Date() } });
  revalidatePath("/follow-ups");
  revalidatePath("/dashboard");
}

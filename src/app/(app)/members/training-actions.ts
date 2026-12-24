"use server";

import { featureError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { canLogTraining, getGymContext } from "@/lib/gym";
import { parseSession, type SessionState } from "@/lib/training";

export async function logSession(memberId: string, _: SessionState, formData: FormData): Promise<SessionState> {
  const { gym, role, user } = await getGymContext();
  if (!canLogTraining(role)) return { error: "You can't log training." };
  const locked = await featureError(gym.id, "training");
  if (locked) return { error: locked };
  const member = await db.member.findFirst({ where: { id: memberId, gymId: gym.id }, select: { id: true } });
  if (!member) return { error: "Member not found." };
  const parsed = await parseSession(gym.id, formData);
  if ("state" in parsed) return parsed.state;
  await db.trainingSession.create({ data: { ...parsed.data, gymId: gym.id, memberId, loggedByName: user.name } });
  revalidatePath(`/members/${memberId}`);
  revalidatePath("/me");
  return { savedAt: Date.now() };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteSession(sessionId: string, _state: { error?: string } | null): Promise<{ error?: string } | null> {
  const { gym, role } = await getGymContext();
  if (!canLogTraining(role)) return { error: "You can't remove training sessions." };
  const session = await db.trainingSession.findFirst({ where: { id: sessionId, gymId: gym.id }, select: { memberId: true } });
  if (!session) return null;
  await db.trainingSession.delete({ where: { id: sessionId } });
  revalidatePath(`/members/${session.memberId}`);
  revalidatePath("/me");
  return null;
}

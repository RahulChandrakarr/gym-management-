"use server";

import { featureError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { GymRole } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { canManageTeam, getCurrentUser, getGymContext, GYM_COOKIE } from "@/lib/gym";

const INVITE_ROLES: GymRole[] = ["STAFF", "TRAINER"];
const COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 } as const;

export type InviteState = { error?: string; savedAt?: number; message?: string; values?: { email: string; role: string } } | null;

function readRole(value: FormDataEntryValue | null): GymRole | null {
  return typeof value === "string" && (INVITE_ROLES as string[]).includes(value) ? (value as GymRole) : null;
}

export async function inviteToTeam(_: InviteState, formData: FormData): Promise<InviteState> {
  const { gym, role, user } = await getGymContext();
  const values = { email: String(formData.get("email") ?? "").trim().toLowerCase(), role: String(formData.get("role") ?? "") };
  if (!canManageTeam(role)) return { error: "Only the gym owner can invite people.", values };
  const locked = await featureError(gym.id, "team");
  if (locked) return { error: locked, values };
  const inviteRole = readRole(values.role);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 200) return { error: "Enter a valid email address.", values };
  if (!inviteRole) return { error: "Choose Staff or Trainer.", values };

  const [member, invited] = await Promise.all([
    db.gymUser.findFirst({ where: { gymId: gym.id, email: values.email }, select: { userId: true } }),
    db.invite.findUnique({ where: { gymId_email: { gymId: gym.id, email: values.email } }, select: { id: true } }),
  ]);
  if (member) return { error: "This person is already on your team.", values };
  if (invited) return { error: "This email already has an invitation.", values };

  await db.invite.create({
    data: { gymId: gym.id, email: values.email, role: inviteRole, invitedById: user.id, invitedByName: user.name },
  });
  revalidatePath("/team");
  return { savedAt: Date.now(), message: `Invitation saved. When ${values.email} signs in to Tallyo, they can join ${gym.name}.` };
}

export async function revokeInvite(inviteId: string) {
  const { gym, role } = await getGymContext();
  if (!canManageTeam(role)) return;
  await db.invite.deleteMany({ where: { id: inviteId, gymId: gym.id } });
  revalidatePath("/team");
}

export async function changeRole(userId: string, formData: FormData) {
  const { gym, role, user } = await getGymContext();
  const next = readRole(formData.get("role"));
  if (!canManageTeam(role) || !next || userId === user.id) return;
  // The owner's own link is never changed here.
  await db.gymUser.updateMany({ where: { gymId: gym.id, userId, role: { not: "OWNER" } }, data: { role: next } });
  revalidatePath("/", "layout");
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function removeFromTeam(userId: string, _state: { error?: string } | null): Promise<{ error?: string } | null> {
  const { gym, role, user } = await getGymContext();
  if (!canManageTeam(role)) return { error: "Only the gym owner can remove people." };
  if (userId === user.id) return { error: "You can't remove yourself." };
  await db.gymUser.deleteMany({ where: { gymId: gym.id, userId, role: { not: "OWNER" } } });
  revalidatePath("/", "layout");
  return null;
}

/** The invited person joins the gym. The invite must be for their own email. */
export async function acceptInvite(inviteId: string) {
  const user = await getCurrentUser();
  const invite = await db.invite.findUnique({ where: { id: inviteId } });
  if (!invite || invite.email !== user.email.toLowerCase()) return;
  await db.$transaction([
    db.gymUser.upsert({
      where: { userId_gymId: { userId: user.id, gymId: invite.gymId } },
      create: { userId: user.id, gymId: invite.gymId, role: invite.role, name: user.name, email: invite.email },
      update: {},
    }),
    db.invite.delete({ where: { id: invite.id } }),
  ]);
  (await cookies()).set(GYM_COOKIE, invite.gymId, COOKIE_OPTIONS);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function declineInvite(inviteId: string) {
  const user = await getCurrentUser();
  await db.invite.deleteMany({ where: { id: inviteId, email: user.email.toLowerCase() } });
  revalidatePath("/", "layout");
}

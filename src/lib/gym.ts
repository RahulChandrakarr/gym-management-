import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { GymRole } from "@/generated/prisma/client";
import { DEV_AUTH, DEV_USER_COOKIE, findDevUser } from "@/lib/auth/dev";
import { auth } from "@/lib/auth/server";
import { isPlatformAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { getGymPlan, hasFeature } from "@/lib/plan";

/** Owners always get in; staff and trainers only while the gym's plan includes team accounts. */
async function usableLinks<T extends { gymId: string; role: GymRole }>(links: T[]): Promise<T[]> {
  const ok = await Promise.all(links.map(async (l) => l.role === "OWNER" || hasFeature(await getGymPlan(l.gymId), "team")));
  return links.filter((_, i) => ok[i]);
}

export const GYM_COOKIE = "tallyo_gym";

export type CurrentUser = { id: string; name: string; email: string };

export type GymContext = {
  user: CurrentUser;
  gym: { id: string; name: string; address: string | null; phone: string | null };
  role: GymRole;
  gyms: { id: string; name: string }[];
};

/** The signed-in user. Redirects to sign-in when there is none. */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  if (DEV_AUTH) {
    const dev = findDevUser((await cookies()).get(DEV_USER_COOKIE)?.value);
    if (!dev) redirect("/dev/login");
    return { id: dev.id, name: dev.name, email: dev.email };
  }
  const { data: session } = await auth.getSession();
  const user = session?.user;
  if (!user) redirect("/auth/sign-in");
  return { id: user.id, name: user.name ?? "", email: user.email ?? "" };
});

/** The selected gym for the signed-in user, or null when they have none yet. */
export const findGymContext = cache(async (): Promise<GymContext | null> => {
  const user = await getCurrentUser();
  const links = await usableLinks(
    await db.gymUser.findMany({
      where: { userId: user.id },
      include: { gym: { select: { id: true, name: true, address: true, phone: true } } },
      orderBy: { createdAt: "asc" },
    }),
  );
  if (links.length === 0) return null;
  const selected = (await cookies()).get(GYM_COOKIE)?.value;
  const link = links.find((l) => l.gymId === selected) ?? links[0];
  return {
    user,
    gym: link.gym,
    role: link.role,
    gyms: links.map((l) => ({ id: l.gym.id, name: l.gym.name })),
  };
});

/** Like findGymContext, but sends users without a gym to their member page or to gym setup. */
export async function getGymContext(): Promise<GymContext> {
  const ctx = await findGymContext();
  if (!ctx) {
    const user = await getCurrentUser();
    // No email here on purpose: an admin opening a gym page without a gym goes to gym setup, not back to /admin.
    redirect(await homePathFor(user.id));
  }
  return ctx;
}

export type HomePath = "/admin" | "/dashboard" | "/me" | "/gyms/new" | "/team-locked";

/** Where to send a user after they sign in: platform admins to the admin page, then their gym, member page or gym setup. */
export async function homePathFor(userId: string, email = ""): Promise<HomePath> {
  if (isPlatformAdmin(email)) return "/admin";
  const [links, member] = await Promise.all([
    db.gymUser.findMany({ where: { userId }, select: { gymId: true, role: true } }),
    db.member.findUnique({ where: { userId }, select: { id: true } }),
  ]);
  if (links.length && (await usableLinks(links)).length) return "/dashboard";
  if (member) return "/me";
  // On a team whose gym plan no longer includes staff and trainer accounts.
  return links.length ? "/team-locked" : "/gyms/new";
}

// Who can do what. Pages hide what a role cannot use; every action checks again on the server.
//            OWNER  STAFF  TRAINER
// members     edit   edit   view
// money       yes    yes    no      (payments, receipts, dues, collections)
// attendance  yes    yes    yes
// training    yes    yes    yes
// follow-ups  yes    yes    no
// plans       edit   view   view
// team        yes    no     no
// delete, reverse payments: owner only

export function canSeeMoney(role: GymRole): boolean {
  return role === "OWNER" || role === "STAFF";
}

export function canMarkAttendance(role: GymRole): boolean {
  return role === "OWNER" || role === "STAFF" || role === "TRAINER";
}

/** Everyone on the team can log and remove training sessions. */
export function canLogTraining(role: GymRole): boolean {
  return role === "OWNER" || role === "STAFF" || role === "TRAINER";
}

export function canFollowUp(role: GymRole): boolean {
  return role === "OWNER" || role === "STAFF";
}

export function canManageTeam(role: GymRole): boolean {
  return role === "OWNER";
}

export function roleLabel(role: GymRole): string {
  return role === "OWNER" ? "Owner" : role === "STAFF" ? "Staff" : "Trainer";
}

export function canManageMembers(role: GymRole): boolean {
  return role === "OWNER" || role === "STAFF";
}

/** Prices are the owner's decision. */
export function canManagePlans(role: GymRole): boolean {
  return role === "OWNER";
}

export function canDeleteMembers(role: GymRole): boolean {
  return role === "OWNER";
}

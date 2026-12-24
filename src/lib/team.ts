import "server-only";
import { db } from "@/lib/db";

export async function listTeam(gymId: string) {
  const [people, invites] = await Promise.all([
    db.gymUser.findMany({ where: { gymId }, orderBy: [{ role: "asc" }, { createdAt: "asc" }] }),
    db.invite.findMany({ where: { gymId }, orderBy: { createdAt: "asc" } }),
  ]);
  return { people, invites };
}

/** Invitations waiting for this email, across all gyms. */
export async function pendingInvitesFor(email: string) {
  if (!email) return [];
  return db.invite.findMany({
    where: { email: email.toLowerCase() },
    include: { gym: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });
}

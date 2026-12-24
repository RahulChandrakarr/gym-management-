import "server-only";
import { db } from "@/lib/db";

export async function listTrainers(gymId: string, q?: string) {
  const query = q?.trim();
  const rows = await db.trainer.findMany({
    where: {
      gymId,
      ...(query && {
        OR: [
          { fullName: { contains: query, mode: "insensitive" } },
          { specialization: { contains: query, mode: "insensitive" } },
          { phone: { contains: query.replace(/\D/g, "") || query } },
        ],
      }),
    },
    orderBy: { fullName: "asc" },
    select: {
      id: true,
      fullName: true,
      phone: true,
      specialization: true,
      _count: { select: { members: { where: { status: "ACTIVE" } } } },
    },
  });
  return rows.map((t) => ({ ...t, activeMembers: t._count.members }));
}

export async function getTrainer(gymId: string, id: string) {
  return db.trainer.findFirst({
    where: { id, gymId },
    include: {
      members: {
        orderBy: { fullName: "asc" },
        select: { id: true, fullName: true, phone: true, status: true },
      },
    },
  });
}

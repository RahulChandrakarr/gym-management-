import "server-only";
import type { MemberStatus, Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { toISODate } from "@/lib/dates";

export type MemberListItem = {
  id: string;
  fullName: string;
  phone: string | null;
  status: MemberStatus;
  trainerName: string | null;
  planName: string | null;
  planEnds: string | null;
};

export const PAGE_SIZE = 100;

export async function listMembers(gymId: string, filters: { q?: string; status?: MemberStatus }) {
  const q = filters.q?.trim();
  const digits = q?.replace(/\D/g, "");
  const where: Prisma.MemberWhereInput = {
    gymId,
    ...(filters.status && { status: filters.status }),
    ...(q && {
      OR: [
        { fullName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        ...(digits ? [{ phone: { contains: digits } }] : []),
      ],
    }),
  };

  const [rows, total, byStatus] = await Promise.all([
    db.member.findMany({
      where,
      orderBy: { fullName: "asc" },
      take: PAGE_SIZE,
      select: {
        id: true,
        fullName: true,
        phone: true,
        status: true,
        trainer: { select: { fullName: true } },
        memberships: {
          orderBy: { endDate: "desc" },
          take: 1,
          select: { planName: true, endDate: true },
        },
      },
    }),
    db.member.count({ where }),
    db.member.groupBy({ by: ["status"], where: { gymId }, _count: { _all: true } }),
  ]);

  const counts: Record<MemberStatus | "ALL", number> = { ALL: 0, ACTIVE: 0, INACTIVE: 0, EXPIRED: 0 };
  for (const g of byStatus) {
    counts[g.status] = g._count._all;
    counts.ALL += g._count._all;
  }

  const members: MemberListItem[] = rows.map((m) => ({
    id: m.id,
    fullName: m.fullName,
    phone: m.phone,
    status: m.status,
    trainerName: m.trainer?.fullName ?? null,
    planName: m.memberships[0]?.planName ?? null,
    planEnds: m.memberships[0] ? toISODate(m.memberships[0].endDate) : null,
  }));

  return { members, total, counts };
}

export async function getMember(gymId: string, id: string) {
  const m = await db.member.findFirst({
    where: { id, gymId },
    include: {
      trainer: { select: { id: true, fullName: true, specialization: true } },
      memberships: { orderBy: { endDate: "desc" }, take: 5, include: { freezes: { orderBy: { startDate: "desc" } } } },
      _count: { select: { trainingSessions: true, attendance: true } },
    },
  });
  if (!m) return null;
  return {
    id: m.id,
    fullName: m.fullName,
    phone: m.phone,
    email: m.email,
    gender: m.gender,
    dateOfBirth: m.dateOfBirth ? toISODate(m.dateOfBirth) : null,
    status: m.status,
    joinedOn: toISODate(m.joinedOn),
    heightCm: m.heightCm === null ? null : Number(m.heightCm),
    weightKg: m.weightKg === null ? null : Number(m.weightKg),
    bodyNotes: m.bodyNotes,
    dietPlan: m.dietPlan,
    trainer: m.trainer,
    memberships: m.memberships.map((s) => ({
      id: s.id,
      planName: s.planName,
      startDate: toISODate(s.startDate),
      endDate: toISODate(s.endDate),
      pricePaise: s.pricePaise - s.discountPaise,
      frozenOn: s.frozenOn ? toISODate(s.frozenOn) : null,
      freezeReason: s.freezeReason,
      freezes: s.freezes.map((f) => ({ id: f.id, startDate: toISODate(f.startDate), endDate: toISODate(f.endDate), days: f.days, reason: f.reason })),
    })),
    sessionCount: m._count.trainingSessions,
    visitCount: m._count.attendance,
    appConnected: m.userId !== null,
  };
}

export type MemberDetail = NonNullable<Awaited<ReturnType<typeof getMember>>>;

export async function listTrainerOptions(gymId: string) {
  return db.trainer.findMany({
    where: { gymId },
    orderBy: { fullName: "asc" },
    select: { id: true, fullName: true },
  });
}

export function bmiOf(heightCm: number | null, weightKg: number | null) {
  if (!heightCm || !weightKg) return null;
  const value = weightKg / (heightCm / 100) ** 2;
  const category =
    value < 18.5 ? "Underweight" : value < 25 ? "Normal" : value < 30 ? "Overweight" : "Obese";
  return { value: Math.round(value * 10) / 10, category };
}

/** A wa.me link for a stored phone number. Ten-digit numbers are treated as Indian. */
export function whatsappLink(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "");
  const number = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

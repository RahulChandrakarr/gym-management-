import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fromISODate, isISODate, todayISO, toISODate } from "@/lib/dates";
import type { WeightPoint, WeightState, WeightValues } from "@/lib/weight-types";

/** Weight entries for a member, oldest first (the chart reads left to right). */
export async function listWeights(gymId: string, memberId: string, take = 60): Promise<WeightPoint[]> {
  const rows = await db.weightLog.findMany({
    where: { gymId, memberId },
    orderBy: [{ measuredOn: "desc" }, { createdAt: "desc" }],
    take,
  });
  return rows.reverse().map((r) => ({ id: r.id, day: toISODate(r.measuredOn), kg: r.weightKg.toNumber(), note: r.note, by: r.recordedByName }));
}

export function parseWeight(formData: FormData): { data: { weightKg: number; measuredOn: string; note: string | null } } | { state: WeightState } {
  const get = (k: keyof WeightValues) => String(formData.get(k) ?? "").trim();
  const values: WeightValues = { weightKg: get("weightKg"), measuredOn: get("measuredOn"), note: get("note") };
  const fieldErrors: NonNullable<WeightState>["fieldErrors"] = {};
  const kg = Number(values.weightKg);
  if (!values.weightKg || !Number.isFinite(kg) || kg < 20 || kg > 300) fieldErrors.weightKg = "Enter a weight from 20 to 300 kg";
  if (!isISODate(values.measuredOn)) fieldErrors.measuredOn = "Enter the date";
  else if (values.measuredOn > todayISO()) fieldErrors.measuredOn = "The date can't be in the future";
  if (values.note.length > 200) fieldErrors.note = "Keep the note under 200 characters";
  if (Object.keys(fieldErrors).length) return { state: { error: "Please fix the highlighted fields.", fieldErrors, values } };
  return { data: { weightKg: Math.round(kg * 10) / 10, measuredOn: values.measuredOn, note: values.note || null } };
}

/** Copies the newest entry to the member's current weight (used for BMI). Leaves it alone when no entries are left. */
export async function syncCurrentWeight(gymId: string, memberId: string) {
  const latest = await db.weightLog.findFirst({
    where: { gymId, memberId },
    orderBy: [{ measuredOn: "desc" }, { createdAt: "desc" }],
    select: { weightKg: true },
  });
  if (latest) await db.member.updateMany({ where: { id: memberId, gymId }, data: { weightKg: latest.weightKg } });
}

export async function addWeight(gymId: string, memberId: string, data: { weightKg: number; measuredOn: string; note: string | null }, byName: string) {
  await db.weightLog.create({
    data: { gymId, memberId, weightKg: new Prisma.Decimal(data.weightKg), measuredOn: fromISODate(data.measuredOn), note: data.note, recordedByName: byName },
  });
  await syncCurrentWeight(gymId, memberId);
}

import "server-only";
import { db } from "@/lib/db";
import { fromISODate, isISODate, todayISO, toISODate } from "@/lib/dates";

export type SessionValues = { trainingTypeId: string; sessionDate: string; durationMinutes: string; notes: string };
export type SessionState = { error?: string; fieldErrors?: Partial<Record<keyof SessionValues, string>>; values?: SessionValues; savedAt?: number } | null;

export type TypeGroup = { category: string; types: { id: string; name: string }[] };

export async function listTrainingTypes(gymId: string): Promise<TypeGroup[]> {
  const types = await db.trainingType.findMany({ where: { gymId }, orderBy: [{ category: "asc" }, { name: "asc" }], select: { id: true, name: true, category: true } });
  const groups = new Map<string, TypeGroup>();
  for (const t of types) {
    const key = t.category ?? "Other";
    if (!groups.has(key)) groups.set(key, { category: key, types: [] });
    groups.get(key)!.types.push({ id: t.id, name: t.name });
  }
  return [...groups.values()];
}

/** Checks a session form. The training type, if given, must belong to the gym. */
export async function parseSession(gymId: string, formData: FormData): Promise<{ data: { trainingTypeId: string | null; sessionDate: Date; durationMinutes: number | null; notes: string | null } } | { state: SessionState }> {
  const read = (k: keyof SessionValues) => String(formData.get(k) ?? "").trim();
  const values: SessionValues = { trainingTypeId: read("trainingTypeId"), sessionDate: read("sessionDate"), durationMinutes: read("durationMinutes"), notes: read("notes") };
  const fieldErrors: NonNullable<Exclude<SessionState, null>["fieldErrors"]> = {};

  if (!isISODate(values.sessionDate)) fieldErrors.sessionDate = "Pick a date";
  else if (values.sessionDate > todayISO()) fieldErrors.sessionDate = "The date can't be in the future";
  const minutes = values.durationMinutes ? Number(values.durationMinutes) : null;
  if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 600)) fieldErrors.durationMinutes = "Enter minutes between 1 and 600";
  if (values.notes.length > 500) fieldErrors.notes = "Keep notes under 500 characters";
  if (values.trainingTypeId) {
    const type = await db.trainingType.findFirst({ where: { id: values.trainingTypeId, gymId }, select: { id: true } });
    if (!type) fieldErrors.trainingTypeId = "Pick a training type from the list";
  }
  if (Object.keys(fieldErrors).length > 0) return { state: { error: "Please fix the highlighted fields.", fieldErrors, values } };

  return {
    data: {
      trainingTypeId: values.trainingTypeId || null,
      sessionDate: fromISODate(values.sessionDate),
      durationMinutes: minutes,
      notes: values.notes || null,
    },
  };
}

export async function listSessions(gymId: string, memberId: string, take = 15) {
  const sessions = await db.trainingSession.findMany({
    where: { gymId, memberId },
    orderBy: [{ sessionDate: "desc" }, { createdAt: "desc" }],
    take,
    include: { trainingType: { select: { name: true } } },
  });
  return sessions.map((s) => ({
    id: s.id,
    day: toISODate(s.sessionDate),
    type: s.trainingType?.name ?? "Workout",
    durationMinutes: s.durationMinutes,
    notes: s.notes,
    loggedByName: s.loggedByName,
  }));
}

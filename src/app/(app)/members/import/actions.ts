"use server";

import { featureError, memberLimitError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { fromISODate } from "@/lib/dates";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { checkRows, type ImportRow, readTable, type SkippedRow, TEMPLATE_HEADERS } from "@/lib/import";

export type PreviewState = {
  error?: string;
  fileName?: string;
  valid?: ImportRow[];
  skipped?: SkippedRow[];
  tooMany?: boolean;
  matched?: string[];
  checkedAt?: number;
} | null;

export type ImportState = { error?: string; imported?: number; skipped?: SkippedRow[] } | null;

async function existingPhones(gymId: string) {
  const rows = await db.member.findMany({ where: { gymId, phone: { not: null } }, select: { phone: true } });
  return new Set(rows.map((r) => r.phone!));
}

/** Step 1: read the file and show what would be imported. Saves nothing. */
export async function previewImport(_: PreviewState, formData: FormData): Promise<PreviewState> {
  const { gym, role } = await getGymContext();
  if (!canManageMembers(role)) return { error: "Your role can't import members." };
  const locked = await featureError(gym.id, "import");
  if (locked) return { error: locked };
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV or Excel file first." };
  try {
    const table = await readTable(file);
    const result = checkRows(table, await existingPhones(gym.id));
    return { fileName: file.name, ...result, checkedAt: Date.now() };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "This file could not be read." };
  }
}

/** Step 2: save the checked rows. They are checked again here, against the members as they are now. */
export async function importMembers(_: ImportState, formData: FormData): Promise<ImportState> {
  const { gym, role } = await getGymContext();
  if (!canManageMembers(role)) return { error: "Your role can't import members." };
  const locked = await featureError(gym.id, "import");
  if (locked) return { error: locked };
  let rows: ImportRow[];
  try {
    rows = JSON.parse(String(formData.get("rows") ?? "[]"));
    if (!Array.isArray(rows)) throw new Error();
  } catch {
    return { error: "Something went wrong. Check the file again." };
  }
  // Rebuild a plain table so the same checks run as on the file.
  const table = [
    ["Line", ...TEMPLATE_HEADERS],
    ...rows.map((r) => [
      String(r.line ?? ""),
      String(r.fullName ?? ""),
      String(r.phone ?? ""),
      String(r.email ?? ""),
      String(r.gender ?? "").toLowerCase(),
      String(r.dateOfBirth ?? ""),
      String(r.joinedOn ?? ""),
      r.heightCm == null ? "" : String(r.heightCm),
      r.weightKg == null ? "" : String(r.weightKg),
      String(r.bodyNotes ?? ""),
    ]),
  ];
  const { valid, skipped } = checkRows(table, await existingPhones(gym.id));
  const lineOf = (i: number) => Number(rows[i]?.line) || i + 2;
  const overLimit = await memberLimitError(gym.id, valid.length);
  if (valid.length > 0 && overLimit) return { error: overLimit };
  if (valid.length > 0) {
    await db.member.createMany({
      data: valid.map((r) => ({
        gymId: gym.id,
        fullName: r.fullName,
        phone: r.phone,
        email: r.email,
        gender: r.gender,
        dateOfBirth: r.dateOfBirth ? fromISODate(r.dateOfBirth) : null,
        joinedOn: fromISODate(r.joinedOn),
        status: "ACTIVE" as const,
        heightCm: r.heightCm,
        weightKg: r.weightKg,
        bodyNotes: r.bodyNotes,
      })),
    });
  }
  revalidatePath("/members");
  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  return { imported: valid.length, skipped: skipped.map((s) => ({ ...s, line: lineOf(s.line - 2) })) };
}

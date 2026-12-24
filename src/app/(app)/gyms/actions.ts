"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser, GYM_COOKIE } from "@/lib/gym";

// The same training types the old gimi app seeded for every gym.
const TRAINING_TYPES: [string, string][] = [
  ...["Back", "Chest", "Legs", "Shoulders", "Arms", "Core"].map((n) => [n, "Main muscle groups"] as [string, string]),
  ...["Biceps", "Triceps", "Forearms"].map((n) => [n, "Arms"] as [string, string]),
  ...["Quadriceps", "Hamstrings", "Glutes", "Calves"].map((n) => [n, "Legs"] as [string, string]),
  ...["Abs", "Obliques", "Lower Back"].map((n) => [n, "Core"] as [string, string]),
  ...[
    "Strength Training", "Hypertrophy", "Endurance", "Powerlifting", "Bodybuilding", "Functional Training",
    "Cross Training", "HIIT", "Circuit Training", "Mobility", "Flexibility", "Cardio", "Plyometrics",
  ].map((n) => [n, "Training styles"] as [string, string]),
];

const COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 } as const;

export type GymFormState = { error?: string; values?: { name: string; address: string; phone: string } } | null;

export async function createGym(_: GymFormState, formData: FormData): Promise<GymFormState> {
  const user = await getCurrentUser();
  const text = (k: string) => {
    const v = formData.get(k);
    return typeof v === "string" ? v.trim() : "";
  };
  const values = { name: text("name"), address: text("address"), phone: text("phone").replace(/[\s()-]/g, "") };
  if (!values.name) return { error: "Enter your gym's name.", values };
  if (values.name.length > 80) return { error: "Keep the gym name under 80 characters.", values };
  if (values.phone && !/^\+?\d{10,15}$/.test(values.phone)) return { error: "Enter a valid phone number.", values };

  const gym = await db.gym.create({
    data: {
      name: values.name,
      address: values.address || null,
      phone: values.phone || null,
      users: { create: { userId: user.id, role: "OWNER", name: user.name, email: user.email.toLowerCase() } },
      trainingTypes: { createMany: { data: TRAINING_TYPES.map(([name, category]) => ({ name, category })) } },
    },
  });
  (await cookies()).set(GYM_COOKIE, gym.id, COOKIE_OPTIONS);
  // The selected gym changes every page, so drop cached copies of all of them.
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function switchGym(formData: FormData) {
  const user = await getCurrentUser();
  const gymId = formData.get("gymId");
  if (typeof gymId !== "string") return;
  const link = await db.gymUser.findUnique({ where: { userId_gymId: { userId: user.id, gymId } } });
  if (!link) return;
  (await cookies()).set(GYM_COOKIE, gymId, COOKIE_OPTIONS);
  // The selected gym changes every page, so drop cached copies of all of them.
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

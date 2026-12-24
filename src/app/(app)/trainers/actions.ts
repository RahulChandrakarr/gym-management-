"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { canDeleteMembers, canManageMembers, getGymContext } from "@/lib/gym";
import { TRAINER_FIELDS, type TrainerField, type TrainerFormState, type TrainerFormValues } from "./form-types";

function read(formData: FormData): TrainerFormValues {
  return Object.fromEntries(
    TRAINER_FIELDS.map((k) => {
      const v = formData.get(k);
      return [k, typeof v === "string" ? v.trim() : ""];
    }),
  ) as TrainerFormValues;
}

async function validate(gymId: string, values: TrainerFormValues, trainerId?: string) {
  const errors: Partial<Record<TrainerField, string>> = {};
  const phone = values.phone.replace(/[\s()-]/g, "");
  if (!values.fullName) errors.fullName = "Enter the trainer's name";
  else if (values.fullName.length > 100) errors.fullName = "Keep the name under 100 characters";
  if (phone && !/^\+?\d{10,15}$/.test(phone)) errors.phone = "Enter a 10 to 15 digit phone number";
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address";
  if (values.specialization.length > 100) errors.specialization = "Keep this under 100 characters";
  if (!errors.fullName) {
    const clash = await db.trainer.findFirst({
      where: { gymId, fullName: { equals: values.fullName, mode: "insensitive" }, ...(trainerId && { NOT: { id: trainerId } }) },
      select: { id: true },
    });
    if (clash) errors.fullName = "A trainer with this name already exists";
  }
  return {
    errors,
    data: {
      fullName: values.fullName,
      phone: phone || null,
      email: values.email.toLowerCase() || null,
      specialization: values.specialization || null,
    },
  };
}

export async function createTrainer(_: TrainerFormState, formData: FormData): Promise<TrainerFormState> {
  const { gym, role } = await getGymContext();
  const values = read(formData);
  if (!canManageMembers(role)) return { error: "You don't have permission to add trainers.", values };
  const { errors, data } = await validate(gym.id, values);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors, values };
  const trainer = await db.trainer.create({ data: { ...data, gymId: gym.id } });
  revalidatePath("/trainers");
  redirect(`/trainers/${trainer.id}`);
}

export async function updateTrainer(trainerId: string, _: TrainerFormState, formData: FormData): Promise<TrainerFormState> {
  const { gym, role } = await getGymContext();
  const values = read(formData);
  if (!canManageMembers(role)) return { error: "You don't have permission to edit trainers.", values };
  const { errors, data } = await validate(gym.id, values, trainerId);
  if (Object.keys(errors).length) return { error: "Please fix the highlighted fields.", fieldErrors: errors, values };
  const { count } = await db.trainer.updateMany({ where: { id: trainerId, gymId: gym.id }, data });
  if (count === 0) return { error: "This trainer no longer exists.", values };
  revalidatePath("/trainers");
  redirect(`/trainers/${trainerId}`);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteTrainer(trainerId: string, _state: { error?: string } | null): Promise<{ error?: string } | null> {
  const { gym, role } = await getGymContext();
  if (!canDeleteMembers(role)) return { error: "Only the gym owner can remove trainers." };
  // Members keep their records; they just lose the assignment.
  await db.$transaction([
    db.member.updateMany({ where: { gymId: gym.id, trainerId }, data: { trainerId: null } }),
    db.trainer.deleteMany({ where: { id: trainerId, gymId: gym.id } }),
  ]);
  revalidatePath("/trainers");
  revalidatePath("/members");
  redirect("/trainers");
}

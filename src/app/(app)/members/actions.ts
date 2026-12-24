"use server";

import { memberLimitError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Gender, MemberStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fromISODate, isISODate, todayISO } from "@/lib/dates";
import { canDeleteMembers, canManageMembers, getGymContext } from "@/lib/gym";
import {
  GENDERS,
  MEMBER_FIELDS,
  STATUSES,
  type MemberField,
  type MemberFormState,
  type MemberFormValues,
} from "./form-types";

const PHONE = /^\+?\d{10,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readForm(formData: FormData): MemberFormValues {
  const entries = MEMBER_FIELDS.map((k) => {
    const v = formData.get(k);
    return [k, typeof v === "string" ? v.trim() : ""];
  });
  return Object.fromEntries(entries) as MemberFormValues;
}

function parse(values: MemberFormValues) {
  const errors: Partial<Record<MemberField, string>> = {};
  const today = todayISO();

  if (!values.fullName) errors.fullName = "Enter the member's name";
  else if (values.fullName.length > 100) errors.fullName = "Keep the name under 100 characters";

  const phone = values.phone.replace(/[\s()-]/g, "");
  if (phone && !PHONE.test(phone)) errors.phone = "Enter a 10 to 15 digit phone number";

  if (values.email && !EMAIL.test(values.email)) errors.email = "Enter a valid email address";

  if (values.gender && !GENDERS.some((g) => g.value === values.gender)) errors.gender = "Choose a gender";
  if (!STATUSES.some((s) => s.value === values.status)) errors.status = "Choose a status";

  if (values.dateOfBirth && (!isISODate(values.dateOfBirth) || values.dateOfBirth >= today))
    errors.dateOfBirth = "Enter a date of birth in the past";

  if (!values.joinedOn) errors.joinedOn = "Enter the joining date";
  else if (!isISODate(values.joinedOn)) errors.joinedOn = "Enter a valid date";

  const number = (field: "heightCm" | "weightKg", min: number, max: number) => {
    if (!values[field]) return null;
    const n = Number(values[field]);
    if (!Number.isFinite(n) || n < min || n > max) {
      errors[field] = `Enter a number from ${min} to ${max}`;
      return null;
    }
    return Math.round(n * 10) / 10;
  };
  const heightCm = number("heightCm", 50, 250);
  const weightKg = number("weightKg", 20, 300);

  if (values.bodyNotes.length > 2000) errors.bodyNotes = "Keep notes under 2000 characters";
  if (values.dietPlan.length > 4000) errors.dietPlan = "Keep the diet plan under 4000 characters";

  const data = {
    fullName: values.fullName,
    phone: phone || null,
    email: values.email.toLowerCase() || null,
    gender: (values.gender || null) as Gender | null,
    dateOfBirth: values.dateOfBirth && !errors.dateOfBirth ? fromISODate(values.dateOfBirth) : null,
    joinedOn: errors.joinedOn ? new Date() : fromISODate(values.joinedOn),
    status: values.status as MemberStatus,
    heightCm,
    weightKg,
    trainerId: values.trainerId || null,
    bodyNotes: values.bodyNotes || null,
    dietPlan: values.dietPlan || null,
  };

  return { errors, data };
}

async function checkReferences(
  gymId: string,
  data: { phone: string | null; trainerId: string | null },
  memberId?: string,
) {
  const errors: Partial<Record<MemberField, string>> = {};
  if (data.trainerId) {
    const trainer = await db.trainer.findFirst({ where: { id: data.trainerId, gymId }, select: { id: true } });
    if (!trainer) errors.trainerId = "Choose a trainer from this gym";
  }
  if (data.phone) {
    const clash = await db.member.findFirst({
      where: { gymId, phone: data.phone, ...(memberId && { NOT: { id: memberId } }) },
      select: { fullName: true },
    });
    if (clash) errors.phone = `${clash.fullName} already has this phone number`;
  }
  return errors;
}

function failed(values: MemberFormValues, fieldErrors: Partial<Record<MemberField, string>>): MemberFormState {
  return { error: "Please fix the highlighted fields.", fieldErrors, values };
}

export async function createMember(_: MemberFormState, formData: FormData): Promise<MemberFormState> {
  const { gym, role } = await getGymContext();
  const values = readForm(formData);
  if (!canManageMembers(role)) return { error: "You don't have permission to add members.", values };
  const overLimit = await memberLimitError(gym.id);
  if (overLimit) return { error: overLimit, values };

  const { errors, data } = parse(values);
  if (Object.keys(errors).length) return failed(values, errors);
  const refErrors = await checkReferences(gym.id, data);
  if (Object.keys(refErrors).length) return failed(values, refErrors);

  const member = await db.member.create({ data: { ...data, gymId: gym.id } });
  revalidatePath("/members");
  redirect(`/members/${member.id}`);
}

export async function updateMember(
  memberId: string,
  _: MemberFormState,
  formData: FormData,
): Promise<MemberFormState> {
  const { gym, role } = await getGymContext();
  const values = readForm(formData);
  if (!canManageMembers(role)) return { error: "You don't have permission to edit members.", values };

  const { errors, data } = parse(values);
  if (Object.keys(errors).length) return failed(values, errors);
  const refErrors = await checkReferences(gym.id, data, memberId);
  if (Object.keys(refErrors).length) return failed(values, refErrors);

  const { count } = await db.member.updateMany({ where: { id: memberId, gymId: gym.id }, data });
  if (count === 0) return { error: "This member no longer exists.", values };
  revalidatePath("/members");
  redirect(`/members/${memberId}`);
}

export async function setMemberStatus(memberId: string, status: MemberStatus) {
  const { gym, role } = await getGymContext();
  if (!canManageMembers(role) || !STATUSES.some((s) => s.value === status)) return;
  await db.member.updateMany({ where: { id: memberId, gymId: gym.id }, data: { status } });
  revalidatePath("/members");
  revalidatePath(`/members/${memberId}`);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteMember(memberId: string, _state: { error?: string } | null): Promise<{ error?: string } | null> {
  const { gym, role } = await getGymContext();
  if (!canDeleteMembers(role)) return { error: "Only the gym owner can remove members." };

  const payments = await db.payment.count({ where: { gymId: gym.id, memberId } });
  if (payments > 0) {
    return { error: "This member has payment records, so they can't be removed. Mark them inactive instead." };
  }
  await db.member.deleteMany({ where: { id: memberId, gymId: gym.id } });
  revalidatePath("/members");
  redirect("/members");
}

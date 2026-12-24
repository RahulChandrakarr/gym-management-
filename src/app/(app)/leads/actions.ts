"use server";

import { featureError, memberLimitError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { LeadSource, LeadStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fromISODate, isISODate, todayISO } from "@/lib/dates";
import { canFollowUp, getGymContext } from "@/lib/gym";
import { LEAD_SOURCES, OPEN_STAGES, type LeadFormState, type LeadFormValues } from "@/lib/lead-options";

const PHONE = /^\+?\d{10,15}$/;

function revalidateLeads() {
  revalidatePath("/leads");
  revalidatePath("/follow-ups");
  revalidatePath("/dashboard");
}

export async function addLead(_: LeadFormState, formData: FormData): Promise<LeadFormState> {
  const { gym, role, user } = await getGymContext();
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const values: LeadFormValues = { name: get("name"), phone: get("phone"), source: get("source"), interest: get("interest"), followUpOn: get("followUpOn") };
  if (!canFollowUp(role)) return { error: "Your role can't add leads.", values };
  const locked = await featureError(gym.id, "leads");
  if (locked) return { error: locked, values };

  const fieldErrors: NonNullable<LeadFormState>["fieldErrors"] = {};
  if (!values.name) fieldErrors.name = "Enter their name";
  else if (values.name.length > 100) fieldErrors.name = "Keep the name under 100 characters";
  const phone = values.phone.replace(/[\s()-]/g, "");
  if (phone && !PHONE.test(phone)) fieldErrors.phone = "Enter a 10 to 15 digit phone number";
  if (!LEAD_SOURCES.some((s) => s.value === values.source)) fieldErrors.source = "Choose where they heard about you";
  if (values.interest.length > 300) fieldErrors.interest = "Keep this under 300 characters";
  if (values.followUpOn && !isISODate(values.followUpOn)) fieldErrors.followUpOn = "Enter a valid date";
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors, values };

  if (phone) {
    const [member, lead] = await Promise.all([
      db.member.findFirst({ where: { gymId: gym.id, phone }, select: { fullName: true } }),
      db.lead.findFirst({ where: { gymId: gym.id, phone, status: { in: [...OPEN_STAGES] } }, select: { name: true } }),
    ]);
    if (member) return { error: "Please fix the highlighted fields.", fieldErrors: { phone: `${member.fullName} is already a member with this number` }, values };
    if (lead) return { error: "Please fix the highlighted fields.", fieldErrors: { phone: `${lead.name} is already an open lead with this number` }, values };
  }

  await db.lead.create({
    data: {
      gymId: gym.id,
      name: values.name,
      phone: phone || null,
      source: values.source as LeadSource,
      interest: values.interest || null,
      followUpOn: values.followUpOn ? fromISODate(values.followUpOn) : null,
      createdByName: user.name,
    },
  });
  revalidateLeads();
  return { savedAt: Date.now(), message: `${values.name} added to leads.` };
}

/** Moves a lead to another open stage, marks it lost, and sets or clears the follow-up date. */
export async function updateLead(leadId: string, formData: FormData) {
  const { gym, role } = await getGymContext();
  if (!canFollowUp(role)) return;
  if (await featureError(gym.id, "leads")) return;
  const status = String(formData.get("status") ?? "");
  const followUpOn = String(formData.get("followUpOn") ?? "");
  if (![...OPEN_STAGES, "LOST"].includes(status as (typeof OPEN_STAGES)[number])) return;
  if (followUpOn && !isISODate(followUpOn)) return;
  await db.lead.updateMany({
    // Joined leads stay joined.
    where: { id: leadId, gymId: gym.id, status: { not: "JOINED" } },
    data: { status: status as LeadStatus, followUpOn: status === "LOST" || !followUpOn ? null : fromISODate(followUpOn) },
  });
  revalidateLeads();
}

/** Makes the lead a member (or links the member who already has their number) and opens the profile. */
export async function convertLead(leadId: string) {
  const { gym, role } = await getGymContext();
  if (!canFollowUp(role)) return;
  if (await featureError(gym.id, "leads")) return;
  const lead = await db.lead.findFirst({ where: { id: leadId, gymId: gym.id } });
  if (!lead) return;
  if (lead.memberId) redirect(`/members/${lead.memberId}`);
  const known = lead.phone ? await db.member.findFirst({ where: { gymId: gym.id, phone: lead.phone }, select: { id: true } }) : null;
  if (!known && (await memberLimitError(gym.id))) return;

  const memberId = await db.$transaction(async (tx) => {
    const existing = lead.phone ? await tx.member.findFirst({ where: { gymId: gym.id, phone: lead.phone }, select: { id: true } }) : null;
    const member =
      existing ??
      (await tx.member.create({
        data: { gymId: gym.id, fullName: lead.name, phone: lead.phone, joinedOn: fromISODate(todayISO()), status: "ACTIVE", bodyNotes: lead.interest },
        select: { id: true },
      }));
    await tx.lead.update({ where: { id: lead.id }, data: { status: "JOINED", memberId: member.id, followUpOn: null } });
    return member.id;
  });
  revalidateLeads();
  revalidatePath("/members");
  redirect(`/members/${memberId}`);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteLead(leadId: string, _state: { error?: string } | null): Promise<{ error?: string } | null> {
  const { gym, role } = await getGymContext();
  if (!canFollowUp(role)) return { error: "Your role can't remove leads." };
  await db.lead.deleteMany({ where: { id: leadId, gymId: gym.id } });
  revalidateLeads();
  return null;
}

"use server";

import { featureError } from "@/lib/plan";
import { revalidatePath } from "next/cache";
import type { ExpenseCategory } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fromISODate, isISODate, todayISO } from "@/lib/dates";
import { EXPENSE_CATEGORIES, type ExpenseFormState, type ExpenseFormValues } from "@/lib/expense-options";
import { canDeleteMembers, canSeeMoney, getGymContext } from "@/lib/gym";

function revalidateMoney() {
  revalidatePath("/expenses");
  revalidatePath("/reports");
  revalidatePath("/dashboard");
}

export async function addExpense(_: ExpenseFormState, formData: FormData): Promise<ExpenseFormState> {
  const { gym, role, user } = await getGymContext();
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  const values: ExpenseFormValues = { category: get("category"), amount: get("amount"), spentOn: get("spentOn"), note: get("note") };
  if (!canSeeMoney(role)) return { error: "Your role can't record expenses.", values };
  const locked = await featureError(gym.id, "expenses");
  if (locked) return { error: locked, values };

  const fieldErrors: NonNullable<ExpenseFormState>["fieldErrors"] = {};
  if (!EXPENSE_CATEGORIES.some((c) => c.value === values.category)) fieldErrors.category = "Choose what the money was for";
  const amount = Number(values.amount.replace(/,/g, ""));
  if (!values.amount || !Number.isFinite(amount) || amount <= 0) fieldErrors.amount = "Enter an amount above zero";
  else if (amount > 10_000_000) fieldErrors.amount = "Enter an amount up to ₹1,00,00,000";
  else if (Math.round(amount * 100) !== amount * 100) fieldErrors.amount = "Use at most two decimal places";
  if (!isISODate(values.spentOn)) fieldErrors.spentOn = "Enter the date";
  else if (values.spentOn > todayISO()) fieldErrors.spentOn = "The date can't be in the future";
  if (values.note.length > 200) fieldErrors.note = "Keep the note under 200 characters";
  if (Object.keys(fieldErrors).length) return { error: "Please fix the highlighted fields.", fieldErrors, values };

  await db.expense.create({
    data: {
      gymId: gym.id,
      category: values.category as ExpenseCategory,
      amountPaise: Math.round(amount * 100),
      spentOn: fromISODate(values.spentOn),
      note: values.note || null,
      recordedByName: user.name,
    },
  });
  revalidateMoney();
  return { savedAt: Date.now(), message: "Expense saved." };
}

/** Owners only, like reversing a payment. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function deleteExpense(expenseId: string, _state: { error?: string } | null): Promise<{ error?: string } | null> {
  const { gym, role } = await getGymContext();
  if (!canDeleteMembers(role)) return { error: "Only the gym owner can delete expenses." };
  await db.expense.deleteMany({ where: { id: expenseId, gymId: gym.id } });
  revalidateMoney();
  return null;
}

import "server-only";
import type { ExpenseCategory } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { fromISODate } from "@/lib/dates";
import { EXPENSE_CATEGORIES } from "@/lib/expense-options";
import { listPaymentsForMonth } from "@/lib/payments";

function nextMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
}

/** Expenses for one month (by the day the money was spent), money collected that month, and the profit. */
export async function getMonthFinances(gymId: string, month: string) {
  const [expenses, { total: collectedPaise }] = await Promise.all([
    db.expense.findMany({
      where: { gymId, spentOn: { gte: fromISODate(`${month}-01`), lt: fromISODate(`${nextMonth(month)}-01`) } },
      orderBy: [{ spentOn: "desc" }, { createdAt: "desc" }],
    }),
    listPaymentsForMonth(gymId, month),
  ]);
  const byCategory = new Map<ExpenseCategory, number>();
  for (const e of expenses) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amountPaise);
  const spentPaise = expenses.reduce((s, e) => s + e.amountPaise, 0);
  return {
    expenses,
    collectedPaise,
    spentPaise,
    profitPaise: collectedPaise - spentPaise,
    categories: EXPENSE_CATEGORIES.filter((c) => byCategory.has(c.value))
      .map((c) => ({ ...c, paise: byCategory.get(c.value)! }))
      .sort((a, b) => b.paise - a.paise),
  };
}

/** Expense totals per month (YYYY-MM) from a start month on, for reports. */
export async function expensesByMonth(gymId: string, fromMonth: string) {
  const rows = await db.expense.findMany({ where: { gymId, spentOn: { gte: fromISODate(`${fromMonth}-01`) } }, select: { spentOn: true, amountPaise: true } });
  const out = new Map<string, number>();
  for (const r of rows) {
    const m = r.spentOn.toISOString().slice(0, 7);
    out.set(m, (out.get(m) ?? 0) + r.amountPaise);
  }
  return out;
}

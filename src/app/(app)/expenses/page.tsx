import { Locked } from "@/components/locked";
import { featureBlock, getGymPlan } from "@/lib/plan";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DeleteButton } from "@/components/delete-button";
import { NoAccess, PageSkeleton, rupees } from "@/components/ui";
import { formatDate, todayISO, toISODate } from "@/lib/dates";
import { categoryLabel } from "@/lib/expense-options";
import { getMonthFinances } from "@/lib/expenses";
import { canDeleteMembers, canSeeMoney, getGymContext } from "@/lib/gym";
import { shiftMonth } from "@/lib/reports";
import { deleteExpense } from "./actions";
import { ExpenseForm } from "./expense-form";

export const metadata: Metadata = { title: "Expenses · Tallyo" };

export default function ExpensesPage({ searchParams }: PageProps<"/expenses">) {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Expenses searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const MONTH_YEAR = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

async function Expenses({ searchParams }: { searchParams: PageProps<"/expenses">["searchParams"] }) {
  const raw = (await searchParams).month;
  const { gym, role } = await getGymContext();
  if (!canSeeMoney(role)) return <NoAccess what="expenses" />;
  const block = featureBlock(await getGymPlan(gym.id), "expenses");
  if (block) return <Locked feature="expenses" block={block} isOwner={role === "OWNER"} />;
  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const requested = Array.isArray(raw) ? raw[0] : raw;
  const month = requested && /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) && requested <= thisMonth ? requested : thisMonth;
  const f = await getMonthFinances(gym.id, month);
  const label = MONTH_YEAR.format(new Date(`${month}-01T00:00:00Z`));
  const owner = canDeleteMembers(role);
  const profit = f.profitPaise;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Expenses and profit</h1>
          <p className="text-sm text-slate-500">What came in, what went out, and what is left.</p>
        </div>
        <nav aria-label="Month" className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 text-sm">
          <Link href={`/expenses?month=${shiftMonth(month, -1)}`} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100" aria-label="Previous month">
            ←
          </Link>
          <span className="min-w-32 text-center font-medium text-slate-900">{label}</span>
          {month < thisMonth ? (
            <Link href={`/expenses?month=${shiftMonth(month, 1)}`} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100" aria-label="Next month">
              →
            </Link>
          ) : (
            <span className="px-2 py-1 text-slate-300" aria-hidden>
              →
            </span>
          )}
        </nav>
      </div>

      <section aria-label="Profit summary" className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Collected</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{rupees(f.collectedPaise)}</p>
          <p className="text-xs text-slate-500">payments received in {label}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Spent</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{rupees(f.spentPaise)}</p>
          <p className="text-xs text-slate-500">
            {f.expenses.length} expense{f.expenses.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className={`rounded-xl border p-4 ${profit < 0 ? "border-red-300 bg-red-50" : "border-green-300 bg-green-50"}`}>
          <p className={`text-sm ${profit < 0 ? "text-red-700" : "text-green-800"}`}>{profit < 0 ? "Loss" : "Profit"}</p>
          <p className={`mt-1 text-2xl font-semibold tabular-nums ${profit < 0 ? "text-red-700" : "text-green-800"}`}>{rupees(Math.abs(profit))}</p>
          <p className={`text-xs ${profit < 0 ? "text-red-700" : "text-green-800"}`}>
            {f.collectedPaise > 0 ? `${Math.round((profit / f.collectedPaise) * 100)}% of collections` : "collected minus spent"}
          </p>
        </div>
      </section>

      {month === thisMonth && (
        <section aria-labelledby="add-expense-title" className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 id="add-expense-title" className="mb-3 text-sm font-semibold text-slate-900">
            Add an expense
          </h2>
          <ExpenseForm today={today} />
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <section aria-labelledby="categories-title" className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
          <h2 id="categories-title" className="mb-3 text-sm font-semibold text-slate-900">
            Where the money went
          </h2>
          {f.categories.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing spent in {label}.</p>
          ) : (
            <ul className="flex flex-col gap-3" aria-label="Spending by category">
              {f.categories.map((c) => {
                const share = Math.round((c.paise / f.spentPaise) * 100);
                return (
                  <li key={c.value} aria-label={c.label}>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-700">{c.label}</span>
                      <span className="tabular-nums text-slate-900">
                        {rupees(c.paise)} <span className="text-xs text-slate-500">· {share}%</span>
                      </span>
                    </div>
                    <div aria-hidden className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-emerald-600" style={{ width: `${share}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="expenses-title" className="rounded-xl border border-slate-200 bg-white lg:col-span-3">
          <h2 id="expenses-title" className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
            Expenses in {label} ({f.expenses.length})
          </h2>
          {f.expenses.length === 0 ? (
            <p className="px-4 py-6 text-sm text-slate-500">No expenses recorded.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {f.expenses.map((e) => (
                <li key={e.id} aria-label={`${categoryLabel(e.category)} ${rupees(e.amountPaise)}`} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{categoryLabel(e.category)}</p>
                    <p className="truncate text-xs text-slate-500">
                      {[formatDate(toISODate(e.spentOn)), e.note, e.recordedByName && `by ${e.recordedByName}`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="tabular-nums font-medium text-slate-900">{rupees(e.amountPaise)}</span>
                  {owner && (
                    <DeleteButton
                      text="Delete"
                      label={`Delete ${categoryLabel(e.category)} expense of ${rupees(e.amountPaise)}`}
                      confirmText={`Delete this ${categoryLabel(e.category).toLowerCase()} expense of ${rupees(e.amountPaise)}?`}
                      action={deleteExpense.bind(null, e.id)}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

"use client";

import { useActionState, useId } from "react";
import { EXPENSE_CATEGORIES, type ExpenseFormState, type ExpenseFormValues } from "@/lib/expense-options";
import { addExpense } from "./actions";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm aria-[invalid=true]:border-red-500";

export function ExpenseForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState<ExpenseFormState, FormData>(addExpense, null);
  const id = useId();
  const v: Partial<ExpenseFormValues> = state?.error ? (state.values ?? {}) : {};
  const err = state?.fieldErrors ?? {};
  const a11y = (name: keyof ExpenseFormValues) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `${id}-${name}-error` : undefined,
  });
  const field = (name: keyof ExpenseFormValues, label: string, control: React.ReactNode) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${id}-${name}`} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {control}
      {err[name] && (
        <p id={`${id}-${name}-error`} className="text-xs text-red-600">
          {err[name]}
        </p>
      )}
    </div>
  );

  return (
    <form action={action} key={state?.savedAt ?? "form"} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
      {field(
        "category",
        "For",
        <select {...a11y("category")} defaultValue={v.category ?? "RENT"} className={input}>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>,
      )}
      {field("amount", "Amount (₹)", <input {...a11y("amount")} required inputMode="decimal" defaultValue={v.amount} placeholder="25000" className={input} />)}
      {field("spentOn", "Date", <input {...a11y("spentOn")} type="date" required max={today} defaultValue={v.spentOn ?? today} className={input} />)}
      {field("note", "Note", <input {...a11y("note")} defaultValue={v.note} placeholder="December rent" className={input} />)}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
        <button disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
          {pending ? "Saving…" : "Add expense"}
        </button>
        {state?.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}
        {state?.message && (
          <p role="status" className="text-sm text-green-700">
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

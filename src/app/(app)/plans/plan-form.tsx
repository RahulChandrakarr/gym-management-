"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import type { PlanFormState, PlanValues } from "./actions";

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 aria-[invalid=true]:border-red-500";

const PRESETS = [
  { days: 30, label: "1 month" },
  { days: 90, label: "3 months" },
  { days: 180, label: "6 months" },
  { days: 365, label: "1 year" },
];

export function PlanForm({
  action,
  initial,
  submitLabel,
  cancelHref,
}: {
  action: (state: PlanFormState, formData: FormData) => Promise<PlanFormState>;
  initial: PlanValues;
  submitLabel: string;
  cancelHref?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const uid = useId();
  // After a successful create the form starts empty again.
  const values = state?.savedAt ? initial : (state?.values ?? initial);
  const errors = state?.fieldErrors ?? {};
  const id = (k: keyof PlanValues) => `${uid}-${k}`;
  const err = (k: keyof PlanValues) =>
    errors[k] ? (
      <p id={`${id(k)}-error`} className="text-sm text-red-600">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof PlanValues) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id(k)}-error` : undefined,
  });

  return (
    <form action={formAction} key={`${JSON.stringify(values)}-${state?.savedAt ?? ""}`} className="grid gap-4 sm:grid-cols-2">
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">
          {state.error}
        </p>
      )}
      {state?.savedAt && (
        <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800 sm:col-span-2">
          Plan added.
        </p>
      )}
      <div className="flex flex-col gap-1">
        <label htmlFor={id("name")} className="text-sm font-medium text-slate-700">Plan name</label>
        <input id={id("name")} name="name" defaultValue={values.name} placeholder="Monthly" className={input} required {...aria("name")} />
        {err("name")}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={id("price")} className="text-sm font-medium text-slate-700">Price (₹)</label>
        <input id={id("price")} name="price" defaultValue={values.price} inputMode="decimal" placeholder="1500" className={input} required {...aria("price")} />
        {err("price")}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={id("durationDays")} className="text-sm font-medium text-slate-700">Duration (days)</label>
        <input id={id("durationDays")} name="durationDays" defaultValue={values.durationDays} inputMode="numeric" list={`${uid}-presets`} placeholder="30" className={input} required {...aria("durationDays")} />
        <datalist id={`${uid}-presets`}>
          {PRESETS.map((p) => (
            <option key={p.days} value={p.days} label={p.label} />
          ))}
        </datalist>
        {err("durationDays") ?? <p className="text-xs text-slate-500">30 = 1 month, 90 = 3 months, 365 = 1 year</p>}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={id("description")} className="text-sm font-medium text-slate-700">Description</label>
        <input id={id("description")} name="description" defaultValue={values.description} placeholder="Gym floor and cardio" className={input} {...aria("description")} />
        {err("description")}
      </div>
      <div className="flex items-center justify-end gap-3 sm:col-span-2">
        {cancelHref && (
          <Link href={cancelHref} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
            Cancel
          </Link>
        )}
        <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60">
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

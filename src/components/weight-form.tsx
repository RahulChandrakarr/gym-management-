"use client";

import { useActionState, useId } from "react";
import type { WeightState, WeightValues } from "@/lib/weight-types";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm aria-[invalid=true]:border-red-500";

export function WeightForm({ action, today, lastKg }: { action: (state: WeightState, formData: FormData) => Promise<WeightState>; today: string; lastKg: number | null }) {
  const [state, formAction, pending] = useActionState(action, null);
  const id = useId();
  const v: Partial<WeightValues> = state?.error ? (state.values ?? {}) : {};
  const err = state?.fieldErrors ?? {};
  const props = (name: keyof WeightValues) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `${id}-${name}-error` : undefined,
  });
  const error = (name: keyof WeightValues) =>
    err[name] && (
      <p id={`${id}-${name}-error`} className="text-xs text-red-600">
        {err[name]}
      </p>
    );
  return (
    <form action={formAction} key={state?.savedAt ?? "form"} className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end">
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-weightKg`} className="text-sm font-medium text-slate-700">
          Weight (kg)
        </label>
        <input {...props("weightKg")} inputMode="decimal" required defaultValue={v.weightKg} placeholder={lastKg ? String(lastKg) : "70"} className={input} />
        {error("weightKg")}
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-measuredOn`} className="text-sm font-medium text-slate-700">
          Date
        </label>
        <input {...props("measuredOn")} type="date" required max={today} defaultValue={v.measuredOn ?? today} className={input} />
        {error("measuredOn")}
      </div>
      <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
        <label htmlFor={`${id}-note`} className="text-sm font-medium text-slate-700">
          Note
        </label>
        <input {...props("note")} defaultValue={v.note} placeholder="Morning, before breakfast" className={input} />
        {error("note")}
      </div>
      <button disabled={pending} className="col-span-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 sm:col-span-1">
        {pending ? "Saving…" : "Log weight"}
      </button>
      {state?.error && (
        <p role="alert" className="col-span-2 text-sm text-red-600 sm:col-span-4">
          {state.error}
        </p>
      )}
    </form>
  );
}

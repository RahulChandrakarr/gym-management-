"use client";

import { useActionState, useId } from "react";
import { LEAD_SOURCES, type LeadFormState, type LeadFormValues } from "@/lib/lead-options";
import { addLead } from "./actions";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm aria-[invalid=true]:border-red-500";

export function LeadForm({ defaultFollowUp }: { defaultFollowUp: string }) {
  const [state, action, pending] = useActionState<LeadFormState, FormData>(addLead, null);
  const id = useId();
  const v: Partial<LeadFormValues> = state?.error ? (state.values ?? {}) : {};
  const err = state?.fieldErrors ?? {};

  const field = (name: keyof LeadFormValues, label: string, control: React.ReactNode) => (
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
  const a11y = (name: keyof LeadFormValues) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": err[name] ? true : undefined,
    "aria-describedby": err[name] ? `${id}-${name}-error` : undefined,
  });

  return (
    <form action={action} key={state?.savedAt ?? "form"} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-start">
      {field("name", "Name", <input {...a11y("name")} required defaultValue={v.name} placeholder="Who asked?" className={input} />)}
      {field("phone", "Phone", <input {...a11y("phone")} type="tel" inputMode="tel" defaultValue={v.phone} placeholder="98765 43210" className={input} />)}
      {field(
        "source",
        "Heard about us from",
        <select {...a11y("source")} defaultValue={v.source ?? "WALK_IN"} className={input}>
          {LEAD_SOURCES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>,
      )}
      {field("interest", "Interested in", <input {...a11y("interest")} defaultValue={v.interest} placeholder="Weight loss, evening batch…" className={input} />)}
      {field("followUpOn", "Follow up on", <input {...a11y("followUpOn")} type="date" defaultValue={v.followUpOn ?? defaultFollowUp} className={input} />)}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
        <button disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
          {pending ? "Adding…" : "Add lead"}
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

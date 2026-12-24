"use client";

import { useActionState, useId } from "react";
import { type FreezeState, freezeMembership, resumeMembership } from "../freeze-actions";

/** Freeze form (collapsed) for a running plan, or the Resume button for a frozen one. */
export function FreezeControls({ membershipId, frozen, start, today }: { membershipId: string; frozen: boolean; start: string; today: string }) {
  const [freezeState, freeze, freezing] = useActionState<FreezeState, FormData>(freezeMembership.bind(null, membershipId), null);
  const [resumeState, resume, resuming] = useActionState<FreezeState>(resumeMembership.bind(null, membershipId), null);
  const id = useId();

  if (frozen) {
    return (
      <form action={resume} className="mt-3 flex flex-wrap items-center gap-2">
        <button disabled={resuming} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
          {resuming ? "Resuming…" : "Resume plan"}
        </button>
        {resumeState?.error && (
          <p role="alert" className="text-xs text-red-600">
            {resumeState.error}
          </p>
        )}
      </form>
    );
  }
  return (
    <details className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-sm" open={!!freezeState?.error}>
      <summary className="cursor-pointer font-medium text-slate-700">Freeze plan</summary>
      <p className="mt-1 text-xs text-slate-500">Pause the plan while they are away or injured. When you resume it, the end date moves out by the days frozen.</p>
      <form action={freeze} className="mt-2 grid gap-2 sm:grid-cols-[auto_1fr_auto] sm:items-end">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-from`} className="text-xs font-medium text-slate-700">
            Frozen from
          </label>
          <input id={`${id}-from`} name="from" type="date" required min={start} max={today} defaultValue={today} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-reason`} className="text-xs font-medium text-slate-700">
            Reason
          </label>
          <input id={`${id}-reason`} name="reason" maxLength={200} placeholder="Travelling, injury…" className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm" />
        </div>
        <button disabled={freezing} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
          {freezing ? "Freezing…" : "Freeze"}
        </button>
      </form>
      {freezeState?.error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {freezeState.error}
        </p>
      )}
    </details>
  );
}

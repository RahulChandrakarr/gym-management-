"use client";

import { useActionState, useId } from "react";

import type { SessionState as State } from "@/lib/training";

type Group = { category: string; types: { id: string; name: string }[] };

/** Log a training session. Used by staff on a member's profile and by members on their own page. */
export function SessionForm({ action, groups, today }: { action: (state: State, formData: FormData) => Promise<State>; groups: Group[]; today: string }) {
  const [state, formAction, pending] = useActionState(action, null);
  const id = useId();
  const v = state?.error ? state.values : undefined;
  const err = state?.fieldErrors ?? {};
  const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm aria-[invalid=true]:border-red-500";
  return (
    <form action={formAction} key={state?.savedAt ?? "form"} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-type`} className="text-sm font-medium text-slate-700">
            Training type
          </label>
          <select id={`${id}-type`} name="trainingTypeId" defaultValue={v?.trainingTypeId ?? ""} aria-invalid={!!err.trainingTypeId} className={input}>
            <option value="">General workout</option>
            {groups.map((g) => (
              <optgroup key={g.category} label={g.category}>
                {g.types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {err.trainingTypeId && <p className="text-xs text-red-600">{err.trainingTypeId}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-date`} className="text-sm font-medium text-slate-700">
              Session date
            </label>
            <input id={`${id}-date`} name="sessionDate" type="date" max={today} defaultValue={v?.sessionDate ?? today} required aria-invalid={!!err.sessionDate} className={input} />
            {err.sessionDate && <p className="text-xs text-red-600">{err.sessionDate}</p>}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-min`} className="text-sm font-medium text-slate-700">
              Minutes
            </label>
            <input id={`${id}-min`} name="durationMinutes" inputMode="numeric" placeholder="45" defaultValue={v?.durationMinutes ?? ""} aria-invalid={!!err.durationMinutes} className={input} />
            {err.durationMinutes && <p className="text-xs text-red-600">{err.durationMinutes}</p>}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-notes`} className="text-sm font-medium text-slate-700">
          Session notes
        </label>
        <textarea id={`${id}-notes`} name="notes" rows={2} placeholder="Exercises, sets, how it felt" defaultValue={v?.notes ?? ""} aria-invalid={!!err.notes} className={input} />
        {err.notes && <p className="text-xs text-red-600">{err.notes}</p>}
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state?.savedAt && (
        <p role="status" className="text-sm text-green-700">
          Session logged.
        </p>
      )}
      <button disabled={pending} className="self-start rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Saving…" : "Log session"}
      </button>
    </form>
  );
}

"use client";

import { useActionState, useId } from "react";
import { inviteToTeam, type InviteState } from "./actions";

export function InviteForm() {
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteToTeam, null);
  const id = useId();
  // A successful save clears the form by remounting the inputs.
  const key = state?.savedAt ?? "form";
  return (
    <form action={action} className="flex flex-col gap-3" key={key}>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-email`} className="text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          defaultValue={state?.error ? state.values?.email : ""}
          placeholder="name@example.com"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium text-slate-700">Role</legend>
        <div className="mt-1 flex gap-2">
          {[
            { value: "STAFF", label: "Staff", hint: "Members, payments, attendance" },
            { value: "TRAINER", label: "Trainer", hint: "Members and attendance, no money" },
          ].map((r) => (
            <label key={r.value} className="flex flex-1 cursor-pointer flex-col rounded-lg border border-slate-300 px-3 py-2 text-sm has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50">
              <span className="flex items-center gap-2 font-medium text-slate-900">
                <input type="radio" name="role" value={r.value} defaultChecked={(state?.error ? state.values?.role : "STAFF") === r.value} />
                {r.label}
              </span>
              <span className="text-xs text-slate-500">{r.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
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
      <button disabled={pending} className="self-start rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Sending…" : "Send invite"}
      </button>
    </form>
  );
}

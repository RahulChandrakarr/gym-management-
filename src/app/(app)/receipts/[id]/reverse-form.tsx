"use client";

import { useActionState, useId, useState } from "react";

export function ReverseForm({ action }: { action: (state: { error?: string } | null, formData: FormData) => Promise<{ error?: string } | null> }) {
  const [state, formAction, pending] = useActionState(action, null);
  const [open, setOpen] = useState(false);
  const uid = useId();
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
        Reverse payment
      </button>
    );
  }
  return (
    <form action={formAction} className="flex w-full flex-col gap-2 sm:max-w-md">
      <label htmlFor={`${uid}-reason`} className="text-sm font-medium text-slate-700">
        Why is this payment being reversed?
      </label>
      <input id={`${uid}-reason`} name="reason" required maxLength={200} placeholder="Entered twice, refund given" className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900" />
      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <button disabled={pending} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
          {pending ? "Reversing..." : "Confirm reversal"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Cancel
        </button>
      </div>
    </form>
  );
}

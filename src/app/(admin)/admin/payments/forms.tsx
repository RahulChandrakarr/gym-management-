"use client";

import { useActionState, useId, useState } from "react";
import { approveUpgrade, rejectUpgrade, saveUpi, type AdminPayState } from "./actions";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const label = "flex flex-col gap-1 text-sm font-medium text-slate-700";

function Status({ state }: { state: AdminPayState }) {
  if (state?.error)
    return (
      <p role="alert" className="text-sm font-medium text-red-600">
        {state.error}
      </p>
    );
  if (state?.message)
    return (
      <p role="status" className="text-sm font-medium text-emerald-700">
        {state.message}
      </p>
    );
  return null;
}

export function UpiForm({ vpa, payee }: { vpa: string; payee: string }) {
  const [state, action, pending] = useActionState(saveUpi, null);
  const v = state?.values ?? { vpa, payee };
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <label className={label}>
        UPI ID
        <input name="vpa" required defaultValue={v.vpa} placeholder="yourname@okaxis" autoComplete="off" spellCheck={false} className={input} />
      </label>
      <label className={label}>
        Name shown when paying
        <input name="payee" required maxLength={50} defaultValue={v.payee} placeholder="Tallyo" className={input} />
      </label>
      <button disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "Saving..." : "Save UPI details"}
      </button>
      <div className="sm:col-span-3">
        <Status state={state} />
      </div>
    </form>
  );
}

/** Approve, or reject with a reason the owner will see. */
export function DecideForms({ id, gym }: { id: string; gym: string }) {
  const [approved, approve, approving] = useActionState(approveUpgrade.bind(null, id), null);
  const [rejected, reject, rejecting] = useActionState(rejectUpgrade.bind(null, id), null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const uid = useId();
  return (
    <div className="flex flex-col gap-2 lg:w-80">
      <div className="flex flex-wrap gap-2">
        <form action={approve}>
          <button disabled={approving || rejecting} aria-label={`Approve payment from ${gym}`} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {approving ? "Approving..." : "Approve"}
          </button>
        </form>
        <button type="button" onClick={() => setRejectOpen((o) => !o)} aria-expanded={rejectOpen} aria-controls={`${uid}-reject`} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
          Reject
        </button>
      </div>
      {rejectOpen && (
        <form id={`${uid}-reject`} action={reject} className="flex flex-col gap-2">
          <label className={label}>
            Reason the owner will see
            <input name="reason" required maxLength={200} placeholder="No payment with this ID arrived" className={input} />
          </label>
          <button disabled={rejecting} aria-label={`Reject payment from ${gym}`} className="w-fit rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {rejecting ? "Rejecting..." : "Reject payment"}
          </button>
        </form>
      )}
      <Status state={approved ?? rejected} />
    </div>
  );
}

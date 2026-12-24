"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import type { PaymentFormState, PaymentValues } from "../../payment-actions";

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 aria-[invalid=true]:border-red-500";

export function PaymentForm({
  action,
  initial,
  modes,
  memberships,
  cancelHref,
}: {
  action: (state: PaymentFormState, formData: FormData) => Promise<PaymentFormState>;
  initial: PaymentValues;
  modes: { value: string; label: string }[];
  memberships: { id: string; label: string }[];
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const uid = useId();
  const v = state?.values ?? initial;
  const errors = state?.fieldErrors ?? {};
  const id = (k: keyof PaymentValues) => `${uid}-${k}`;
  const err = (k: keyof PaymentValues) =>
    errors[k] ? (
      <p id={`${id(k)}-error`} className="text-sm text-red-600">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof PaymentValues) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id(k)}-error` : undefined,
  });

  return (
    <form action={formAction} key={JSON.stringify(v)} className="flex flex-col gap-6">
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <div className="flex flex-col gap-1">
          <label htmlFor={id("amount")} className="text-sm font-medium text-slate-700">Amount received (₹)</label>
          <input id={id("amount")} name="amount" inputMode="decimal" defaultValue={v.amount} className={`${input} text-lg font-semibold`} required {...aria("amount")} />
          {err("amount")}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={id("paidOn")} className="text-sm font-medium text-slate-700">Date</label>
          <input id={id("paidOn")} name="paidOn" type="date" defaultValue={v.paidOn} className={input} required {...aria("paidOn")} />
          {err("paidOn")}
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1 text-sm font-medium text-slate-700">Paid by</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {modes.map((m) => (
              <label key={m.value} className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-700 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50 has-[:checked]:text-emerald-800">
                <input type="radio" name="mode" value={m.value} defaultChecked={v.mode === m.value} className="sr-only" />
                {m.label}
              </label>
            ))}
          </div>
          {err("mode")}
        </fieldset>
        {memberships.length > 0 && (
          <div className="flex flex-col gap-1 sm:col-span-2">
            <label htmlFor={id("membershipId")} className="text-sm font-medium text-slate-700">For membership</label>
            <select id={id("membershipId")} name="membershipId" defaultValue={v.membershipId} className={input} {...aria("membershipId")}>
              <option value="">Not linked to a membership</option>
              {memberships.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            {err("membershipId")}
          </div>
        )}
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor={id("note")} className="text-sm font-medium text-slate-700">Note</label>
          <input id={id("note")} name="note" defaultValue={v.note} placeholder="UPI reference, cheque number" className={input} {...aria("note")} />
          {err("note")}
        </div>
      </section>
      <div className="flex items-center justify-end gap-3">
        <Link href={cancelHref} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Cancel
        </Link>
        <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60">
          {pending ? "Saving..." : "Save payment"}
        </button>
      </div>
    </form>
  );
}

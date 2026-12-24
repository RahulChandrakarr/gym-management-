"use client";

import { useActionState, useState } from "react";
import { requestUpgrade } from "./actions";

export type PayOption = { cycle: "MONTHLY" | "YEARLY"; label: string; amount: string; link: string; qrSvg: string };

/** Pick monthly or yearly, pay by QR or UPI app, then enter the transaction ID. */
export function UpgradeForm({ options, vpa, payee }: { options: PayOption[]; vpa: string; payee: string }) {
  const [cycle, setCycle] = useState<PayOption["cycle"]>("MONTHLY");
  const [state, action, pending] = useActionState(requestUpgrade, null);
  const opt = options.find((o) => o.cycle === cycle) ?? options[0];

  if (state?.message)
    return (
      <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
        {state.message}
      </p>
    );

  return (
    <form action={action} className="flex flex-col gap-5">
      {/* A hidden field, so the choice survives the form reset React does after each submit. */}
      <input type="hidden" name="billingCycle" value={cycle} />
      <fieldset>
        <legend className="text-sm font-medium text-slate-700">1. Choose how to pay</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {options.map((o) => (
            <label key={o.cycle} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-800 has-[:checked]:border-[#f26b1d] has-[:checked]:bg-[#f26b1d]/10">
              <input type="radio" name="cycle-choice" value={o.cycle} checked={cycle === o.cycle} onChange={() => setCycle(o.cycle)} className="accent-[#f26b1d]" />
              {o.label}: {o.amount}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div role="img" aria-label={`QR code to pay ${opt.amount} to ${vpa}`} className="h-48 w-48 rounded-xl border border-slate-200 bg-white p-2 [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: opt.qrSvg }} />
        <div className="flex flex-col gap-2 text-sm text-slate-600">
          <p className="font-medium text-slate-700">2. Pay {opt.amount} by UPI</p>
          <p>Scan the code with any UPI app, or on this phone tap the button.</p>
          <a href={opt.link} className="w-fit rounded-lg bg-[#f26b1d] px-4 py-2 font-semibold text-[#121418]">
            Open in UPI app
          </a>
          <p>
            Paying to <span className="font-mono font-semibold text-slate-900">{vpa}</span> ({payee})
          </p>
        </div>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
        3. Transaction ID (UTR) from your payment app
        <input name="utr" required inputMode="text" autoComplete="off" spellCheck={false} placeholder="12 digits, e.g. 412345678901" defaultValue={state?.utr ?? ""} className="w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm" />
        <span className="text-xs font-normal text-slate-500">Find it on the payment receipt in your UPI app, often called UTR or UPI reference.</span>
      </label>
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="w-fit rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "Sending..." : "I have paid, send for approval"}
      </button>
    </form>
  );
}

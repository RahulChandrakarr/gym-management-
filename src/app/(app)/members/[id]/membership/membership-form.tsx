"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { planEndDate } from "@/lib/dates";
import { paiseToInput } from "@/lib/money";
import type { MembershipFormState, MembershipValues } from "../../membership-actions";

type Plan = { id: string; name: string; durationDays: number; pricePaise: number; label: string };

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 aria-[invalid=true]:border-red-500";

export function MembershipForm({
  action,
  plans,
  defaultStart,
  cancelHref,
}: {
  action: (state: MembershipFormState, formData: FormData) => Promise<MembershipFormState>;
  plans: Plan[];
  defaultStart: string;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const uid = useId();
  const first = plans[0];
  const [v, setV] = useState<MembershipValues>(
    state?.values ?? {
      planId: first?.id ?? "",
      startDate: defaultStart,
      endDate: first ? planEndDate(defaultStart, first.durationDays) : defaultStart,
      price: first ? paiseToInput(first.pricePaise) : "",
      discount: "",
      notes: "",
    },
  );
  const errors = state?.fieldErrors ?? {};
  const plan = plans.find((p) => p.id === v.planId);

  // Picking a plan or a start date fills in the end date and price; both stay editable.
  const choosePlan = (planId: string) => {
    const p = plans.find((x) => x.id === planId);
    setV((s) => ({ ...s, planId, ...(p && { endDate: planEndDate(s.startDate, p.durationDays), price: paiseToInput(p.pricePaise) }) }));
  };
  const chooseStart = (startDate: string) => {
    setV((s) => ({ ...s, startDate, ...(plan && startDate && { endDate: planEndDate(startDate, plan.durationDays) }) }));
  };

  const id = (k: keyof MembershipValues) => `${uid}-${k}`;
  const err = (k: keyof MembershipValues) =>
    errors[k] ? (
      <p id={`${id(k)}-error`} className="text-sm text-red-600">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof MembershipValues) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id(k)}-error` : undefined,
  });
  const set = (k: keyof MembershipValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));

  const price = Number(v.price.replace(/,/g, "")) || 0;
  const discount = Number(v.discount.replace(/,/g, "")) || 0;
  const total = Math.max(0, price - discount);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <fieldset className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <legend className="px-1 text-base font-semibold text-slate-900">Plan</legend>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Plan">
          {plans.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50">
              <span className="flex items-center gap-3">
                <input type="radio" name="planId" value={p.id} checked={v.planId === p.id} onChange={() => choosePlan(p.id)} className="accent-emerald-600" />
                <span>
                  <span className="block font-medium text-slate-900">{p.name}</span>
                  <span className="block text-sm text-slate-500">{p.label}</span>
                </span>
              </span>
              <span className="font-semibold tabular-nums text-slate-900">₹{paiseToInput(p.pricePaise)}</span>
            </label>
          ))}
        </div>
        {err("planId")}
      </fieldset>

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 sm:p-6">
        <div className="flex flex-col gap-1">
          <label htmlFor={id("startDate")} className="text-sm font-medium text-slate-700">Start date</label>
          <input id={id("startDate")} name="startDate" type="date" value={v.startDate} onChange={(e) => chooseStart(e.target.value)} className={input} required {...aria("startDate")} />
          {err("startDate")}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={id("endDate")} className="text-sm font-medium text-slate-700">End date</label>
          <input id={id("endDate")} name="endDate" type="date" value={v.endDate} onChange={set("endDate")} className={input} required {...aria("endDate")} />
          {err("endDate")}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={id("price")} className="text-sm font-medium text-slate-700">Price (₹)</label>
          <input id={id("price")} name="price" inputMode="decimal" value={v.price} onChange={set("price")} className={input} required {...aria("price")} />
          {err("price")}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={id("discount")} className="text-sm font-medium text-slate-700">Discount (₹)</label>
          <input id={id("discount")} name="discount" inputMode="decimal" value={v.discount} onChange={set("discount")} placeholder="0" className={input} {...aria("discount")} />
          {err("discount")}
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor={id("notes")} className="text-sm font-medium text-slate-700">Notes</label>
          <textarea id={id("notes")} name="notes" rows={2} value={v.notes} onChange={set("notes")} className={input} {...aria("notes")} />
          {err("notes")}
        </div>
        <p className="text-sm text-slate-600 sm:col-span-2">
          Total to pay: <span className="font-semibold tabular-nums text-slate-900">₹{total.toLocaleString("en-IN")}</span>
        </p>
      </section>

      <div className="flex items-center justify-end gap-3">
        <Link href={cancelHref} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Cancel
        </Link>
        <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60">
          {pending ? "Saving..." : "Save membership"}
        </button>
      </div>
    </form>
  );
}

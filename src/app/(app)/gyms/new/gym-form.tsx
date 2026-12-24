"use client";

import { useActionState, useId } from "react";
import { createGym, type GymFormState } from "../actions";

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20";

export function GymForm() {
  const [state, action, pending] = useActionState<GymFormState, FormData>(createGym, null);
  const v = state?.values;
  const uid = useId();
  return (
    <form action={action} className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6" key={JSON.stringify(v ?? {})}>
      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <div className="flex flex-col gap-1">
        <label htmlFor={`${uid}-name`} className="text-sm font-medium text-slate-700">Gym name</label>
        <input id={`${uid}-name`} name="name" className={input} defaultValue={v?.name} placeholder="Iron Paradise Fitness" required />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${uid}-address`} className="text-sm font-medium text-slate-700">Address</label>
        <input id={`${uid}-address`} name="address" className={input} defaultValue={v?.address} placeholder="Street, area, city" />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${uid}-phone`} className="text-sm font-medium text-slate-700">Gym phone</label>
        <input id={`${uid}-phone`} name="phone" className={input} defaultValue={v?.phone} inputMode="tel" placeholder="98765 43210" />
      </div>
      <button disabled={pending} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
        {pending ? "Creating..." : "Create gym"}
      </button>
    </form>
  );
}

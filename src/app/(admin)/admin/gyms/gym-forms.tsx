"use client";

import { useActionState, useId, useState } from "react";
import type { Tier } from "@/lib/features";
import { adminCreateGym, adminDeleteGym, adminSetPlan, adminUpdateGym, type AdminGymState } from "./actions";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
const label = "flex flex-col gap-1 text-sm font-medium text-slate-700";
const primary = "rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60";

function Status({ state }: { state: AdminGymState }) {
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

function GymFields({ values }: { values?: { name?: string; address?: string | null; phone?: string | null } }) {
  return (
    <>
      <label className={label}>
        Gym name
        <input name="name" required maxLength={80} defaultValue={values?.name ?? ""} className={input} />
      </label>
      <label className={label}>
        Address
        <input name="address" defaultValue={values?.address ?? ""} className={input} />
      </label>
      <label className={label}>
        Phone
        <input name="phone" type="tel" defaultValue={values?.phone ?? ""} className={input} />
      </label>
    </>
  );
}

export function CreateGymForm({ tiers }: { tiers: Tier[] }) {
  const [state, action, pending] = useActionState(adminCreateGym, null);
  const uid = useId();
  const v = state?.values;
  return (
    <form action={action} className="flex flex-col gap-4">
      <GymFields values={v} />
      <fieldset className="grid gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold text-slate-900">Owner</legend>
        <label className={label}>
          Owner email
          <input name="ownerEmail" type="email" required defaultValue={v?.ownerEmail ?? ""} className={input} />
        </label>
        <label className={label}>
          Owner name
          <input name="ownerName" defaultValue={v?.ownerName ?? ""} className={input} />
        </label>
        <p className="text-xs text-slate-500 sm:col-span-2">If this person has signed in before, they own the gym straight away. Otherwise they see an invitation when they first sign in.</p>
      </fieldset>
      <div className={label}>
        <label htmlFor={`tierId-${uid}`}>Plan</label>
        <select id={`tierId-${uid}`} name="tierId" defaultValue={v?.tierId ?? "TRIAL"} className={input}>
          <option value="TRIAL">Free trial of Pro, then Free</option>
          {tiers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <Status state={state} />
      <button disabled={pending} className={`${primary} w-fit`}>
        {pending ? "Creating..." : "Create gym"}
      </button>
    </form>
  );
}

export function EditGymForm({ gymId, values }: { gymId: string; values: { name: string; address: string | null; phone: string | null } }) {
  const [state, action, pending] = useActionState(adminUpdateGym.bind(null, gymId), null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <GymFields values={state?.values ?? values} />
      <Status state={state} />
      <button disabled={pending} className={`${primary} w-fit`}>
        {pending ? "Saving..." : "Save details"}
      </button>
    </form>
  );
}

export function PlanForm({ gymId, tiers, tierId, billingCycle, onTrial }: { gymId: string; tiers: Tier[]; tierId: string; billingCycle: string | null; onTrial: boolean }) {
  const [state, action, pending] = useActionState(adminSetPlan.bind(null, gymId), null);
  const uid = useId();
  // Controlled, so a choice survives the form reset after a failed save.
  const [tier, setTier] = useState(tierId);
  const [cycle, setCycle] = useState(billingCycle ?? "");
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={label}>
          <label htmlFor={`tierId-${uid}`}>Plan</label>
          <select id={`tierId-${uid}`} name="tierId" value={tier} onChange={(e) => setTier(e.target.value)} className={input}>
            {tiers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div className={label}>
          <label htmlFor={`billingCycle-${uid}`}>Billing</label>
          <select id={`billingCycle-${uid}`} name="billingCycle" value={cycle} onChange={(e) => setCycle(e.target.value)} className={input}>
            <option value="">None (free plan)</option>
            <option value="MONTHLY">Monthly</option>
            <option value="YEARLY">Yearly</option>
          </select>
        </div>
      </div>
      <div className={label}>
        <label htmlFor={`trial-${uid}`}>Trial</label>
        <select id={`trial-${uid}`} name="trial" defaultValue="keep" className={input}>
          <option value="keep">{onTrial ? "Keep the trial running" : "No change"}</option>
          <option value="start">Start a new 14-day trial of Pro</option>
          {onTrial && <option value="end">End the trial now</option>}
        </select>
      </div>
      <Status state={state} />
      <button disabled={pending} className={`${primary} w-fit`}>
        {pending ? "Saving..." : "Save plan"}
      </button>
    </form>
  );
}

export function DeleteGymForm({ gymId, name }: { gymId: string; name: string }) {
  const [state, action, pending] = useActionState(adminDeleteGym.bind(null, gymId), null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <p className="text-sm text-slate-600">
        This deletes {name} with all its members, payments, attendance and team links. It cannot be undone.
      </p>
      <label className={label}>
        Type the gym name to confirm
        <input name="confirm" autoComplete="off" className={input} />
      </label>
      <Status state={state} />
      <button disabled={pending} className="w-fit rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "Deleting..." : "Delete gym"}
      </button>
    </form>
  );
}

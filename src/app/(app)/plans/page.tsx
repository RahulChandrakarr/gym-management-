import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton, rupees } from "@/components/ui";
import { canManagePlans, getGymContext } from "@/lib/gym";
import { durationLabel, listPlans } from "@/lib/plans";
import { createPlan, setPlanActive } from "./actions";
import { PlanForm } from "./plan-form";

export const metadata: Metadata = { title: "Plans · Tallyo" };

export default function PlansPage() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Plans />
      </Suspense>
    </div>
  );
}

async function Plans() {
  const { gym, role } = await getGymContext();
  const plans = await listPlans(gym.id);
  const owner = canManagePlans(role);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Plans</h1>
        <p className="text-sm text-slate-500">Membership plans members can buy. Changing a price doesn&apos;t change memberships already sold.</p>
      </div>

      {owner && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Add a plan</h2>
          <PlanForm action={createPlan} initial={{ name: "", durationDays: "30", price: "", description: "" }} submitLabel="Add plan" />
        </section>
      )}

      {plans.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-900">No plans yet</p>
          <p className="mt-1 text-sm text-slate-500">Add plans like Monthly, Quarterly and Yearly.</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <li key={p.id} className={`flex flex-col gap-3 rounded-xl border bg-white p-4 ${p.isActive ? "border-slate-200" : "border-dashed border-slate-300 opacity-70"}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-slate-900">{p.name}</h3>
                  <p className="text-sm text-slate-500">{durationLabel(p.durationDays)}</p>
                </div>
                {!p.isActive && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">Archived</span>}
              </div>
              <p className="text-2xl font-semibold tabular-nums text-slate-900">{rupees(p.pricePaise)}</p>
              {p.description && <p className="text-sm text-slate-600">{p.description}</p>}
              <p className="text-xs text-slate-500">Sold {p.timesSold} time{p.timesSold === 1 ? "" : "s"}</p>
              {owner && (
                <div className="mt-auto flex gap-2">
                  <Link href={`/plans/${p.id}/edit`} aria-label={`Edit ${p.name}`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    Edit
                  </Link>
                  <form action={setPlanActive.bind(null, p.id, !p.isActive)}>
                    <button aria-label={`${p.isActive ? "Archive" : "Restore"} ${p.name}`} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
                      {p.isActive ? "Archive" : "Restore"}
                    </button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

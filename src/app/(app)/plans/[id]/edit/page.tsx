import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { canManagePlans, getGymContext } from "@/lib/gym";
import { paiseToInput } from "@/lib/money";
import { getPlan } from "@/lib/plans";
import { updatePlan } from "../../actions";
import { PlanForm } from "../../plan-form";

export const metadata: Metadata = { title: "Edit plan · Tallyo" };

export default function EditPlanPage({ params }: PageProps<"/plans/[id]/edit">) {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Link href="/plans" className="text-sm text-slate-500 hover:text-slate-900">
        ← Plans
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-semibold text-slate-900">Edit plan</h1>
      <Suspense fallback={<PageSkeleton />}>
        <EditPlan params={params} />
      </Suspense>
    </div>
  );
}

async function EditPlan({ params }: { params: PageProps<"/plans/[id]/edit">["params"] }) {
  const { id } = await params;
  const { gym, role } = await getGymContext();
  if (!canManagePlans(role)) return <p className="text-slate-600">Only the gym owner can change plans.</p>;
  const plan = await getPlan(gym.id, id);
  if (!plan) notFound();
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
      <PlanForm
        action={updatePlan.bind(null, plan.id)}
        initial={{
          name: plan.name,
          durationDays: String(plan.durationDays),
          price: paiseToInput(plan.pricePaise),
          description: plan.description ?? "",
        }}
        submitLabel="Save changes"
        cancelHref="/plans"
      />
    </div>
  );
}

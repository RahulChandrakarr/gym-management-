import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { addDays, formatDate, todayISO } from "@/lib/dates";
import { canManageMembers, canManagePlans, getGymContext } from "@/lib/gym";
import { getMember } from "@/lib/members";
import { durationLabel, listPlans } from "@/lib/plans";
import { createMembership } from "../../membership-actions";
import { MembershipForm } from "./membership-form";

export const metadata: Metadata = { title: "Add membership · Tallyo" };

export default function NewMembershipPage({ params }: PageProps<"/members/[id]/membership">) {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <NewMembership params={params} />
      </Suspense>
    </div>
  );
}

async function NewMembership({ params }: { params: PageProps<"/members/[id]/membership">["params"] }) {
  const { id } = await params;
  const { gym, role } = await getGymContext();
  const member = await getMember(gym.id, id);
  if (!member) notFound();
  if (!canManageMembers(role)) return <p className="text-slate-600">You don&apos;t have permission to add memberships.</p>;
  const plans = await listPlans(gym.id, { activeOnly: true });

  // Renewals start the day after the current membership ends, if it hasn't ended yet.
  const today = todayISO();
  const current = member.memberships[0];
  const renewing = current && current.endDate >= today;
  const defaultStart = renewing ? addDays(current.endDate, 1) : today;

  return (
    <>
      <Link href={`/members/${member.id}`} className="text-sm text-slate-500 hover:text-slate-900">
        ← {member.fullName}
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">{renewing ? "Renew membership" : "Add membership"}</h1>
      <p className="mb-4 text-sm text-slate-500">
        {renewing ? `Current ${current.planName} plan ends ${formatDate(current.endDate)}.` : `For ${member.fullName}.`}
      </p>
      {plans.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-medium text-slate-900">No plans yet</p>
          <p className="mt-1 text-sm text-slate-500">
            {canManagePlans(role) ? (
              <>
                <Link href="/plans" className="text-emerald-700 underline">Add a plan</Link> first.
              </>
            ) : (
              "Ask the gym owner to add plans."
            )}
          </p>
        </div>
      ) : (
        <MembershipForm
          action={createMembership.bind(null, member.id)}
          plans={plans.map((p) => ({ id: p.id, name: p.name, durationDays: p.durationDays, pricePaise: p.pricePaise, label: durationLabel(p.durationDays) }))}
          defaultStart={defaultStart}
          cancelHref={`/members/${member.id}`}
        />
      )}
    </>
  );
}

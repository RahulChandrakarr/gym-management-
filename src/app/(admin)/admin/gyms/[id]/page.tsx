import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton, rupees } from "@/components/ui";
import { getAdminGym, requireAdmin } from "@/lib/admin";
import { formatDate, gymDayOf } from "@/lib/dates";
import { roleLabel } from "@/lib/gym";
import { getTiers } from "@/lib/pricing";
import { PlanBadge } from "../../gyms-table";
import { DeleteGymForm, EditGymForm, PlanForm } from "../gym-forms";

export const metadata: Metadata = { title: "Gym · Admin · Tallyo" };

export default function AdminGymPage({ params, searchParams }: PageProps<"/admin/gyms/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gym params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const STATUS: Record<string, string> = { ACTIVE: "Active", INACTIVE: "Inactive", EXPIRED: "Expired" };

async function Gym({ params, searchParams }: { params: PageProps<"/admin/gyms/[id]">["params"]; searchParams: PageProps<"/admin/gyms/[id]">["searchParams"] }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  await requireAdmin();
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";
  const [data, tiers] = await Promise.all([getAdminGym(id, q), getTiers()]);
  if (!data) notFound();
  const { gym, plan, members, memberCount, activeCount, collectedPaise, collectedThisMonthPaise, invites } = data;
  const onTrial = plan === "Trial";

  const stats: [string, string | number][] = [
    ["Members", memberCount],
    ["Active", activeCount],
    ["Users", gym.users.length],
    ["Collected this month", rupees(collectedThisMonthPaise)],
    ["Collected in total", rupees(collectedPaise)],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/gyms" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          ← Gyms
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-slate-900">{gym.name}</h1>
          <PlanBadge plan={plan} />
        </div>
        <p className="text-sm text-slate-500">
          {gym.address ? `${gym.address} · ` : ""}Signed up {formatDate(gymDayOf(gym.createdAt))}
          {onTrial && gym.trialEndsAt ? ` · trial until ${formatDate(gymDayOf(gym.trialEndsAt))}` : ""}
        </p>
      </div>

      <section aria-label="Gym totals" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">{value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="details-title" className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 id="details-title" className="mb-4 text-sm font-semibold text-slate-900">
            Details
          </h2>
          <EditGymForm gymId={gym.id} values={{ name: gym.name, address: gym.address, phone: gym.phone }} />
        </section>
        <section aria-labelledby="plan-title" className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 id="plan-title" className="mb-4 text-sm font-semibold text-slate-900">
            Tallyo plan
          </h2>
          <PlanForm gymId={gym.id} tiers={tiers} tierId={gym.tierId} billingCycle={gym.billingCycle} onTrial={onTrial} />
        </section>
      </div>

      <section aria-labelledby="team-title" className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="team-title" className="mb-3 text-sm font-semibold text-slate-900">
          Team ({gym.users.length})
        </h2>
        <ul className="divide-y divide-slate-100">
          {gym.users.map((u) => (
            <li key={u.userId} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span>
                <span className="font-medium text-slate-900">{u.name || u.email}</span>
                <span className="text-slate-500"> · {u.email}</span>
              </span>
              <span className="text-slate-600">{roleLabel(u.role)}</span>
            </li>
          ))}
          {invites.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span className="text-slate-700">{i.email}</span>
              <span className="text-slate-500">Invited as {roleLabel(i.role)}</span>
            </li>
          ))}
          {gym.users.length === 0 && invites.length === 0 && <li className="py-2 text-sm text-slate-500">Nobody yet.</li>}
        </ul>
      </section>

      <section aria-labelledby="members-title" className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 id="members-title" className="text-sm font-semibold text-slate-900">
            Members ({memberCount})
          </h2>
          <form role="search" className="flex w-full gap-2 sm:w-auto">
            <label htmlFor="member-q" className="sr-only">
              Search members
            </label>
            <input id="member-q" name="q" type="search" defaultValue={q} placeholder="Name or phone" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm" />
            <button className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white">Search</button>
          </form>
        </div>
        {members.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-slate-500">{q ? "No members match." : "No members yet."}</p>
        ) : (
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Members table">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-2 font-medium">Name</th>
                  <th className="px-4 py-2 font-medium">Phone</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                  <th className="px-4 py-2 font-medium">Joined</th>
                  <th className="px-4 py-2 font-medium">App login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id} aria-label={m.fullName}>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{m.fullName}</td>
                    <td className="px-4 py-2.5 text-slate-600">{m.phone ?? "—"}</td>
                    <td className="px-4 py-2.5 text-slate-600">{STATUS[m.status]}</td>
                    <td className="px-4 py-2.5 text-slate-600">{formatDate(m.joinedOn)}</td>
                    <td className="px-4 py-2.5 text-slate-600">{m.userId ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {memberCount > members.length && !q && <p className="px-4 py-3 text-xs text-slate-500">Showing the first {members.length}. Search to find others.</p>}
          </div>
        )}
      </section>

      <section aria-labelledby="plans-title" className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="plans-title" className="mb-3 text-sm font-semibold text-slate-900">
          Membership plans ({gym.plans.length})
        </h2>
        {gym.plans.length === 0 ? (
          <p className="text-sm text-slate-500">No plans yet.</p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {gym.plans.map((p) => (
              <li key={p.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <p className="font-medium text-slate-900">
                  {p.name} {!p.isActive && <span className="text-xs font-normal text-slate-500">(archived)</span>}
                </p>
                <p className="text-slate-500">
                  {p.durationDays} days · {rupees(p.pricePaise)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="delete-title" className="rounded-xl border border-red-200 bg-white p-5">
        <h2 id="delete-title" className="mb-3 text-sm font-semibold text-red-700">
          Delete gym
        </h2>
        <DeleteGymForm gymId={gym.id} name={gym.name} />
      </section>
    </div>
  );
}

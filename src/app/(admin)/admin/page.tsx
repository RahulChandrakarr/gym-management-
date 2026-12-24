import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ColumnChart } from "@/components/column-chart";
import { PageSkeleton, rupees } from "@/components/ui";
import { getAdminOverview, getPlatformOverview, requireAdmin } from "@/lib/admin";
import { GymsTable } from "./gyms-table";

export const metadata: Metadata = { title: "Admin · Tallyo" };

export default function AdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview />
    </Suspense>
  );
}

const MONTH = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" });
const MONTH_YEAR = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const monthDate = (m: string) => new Date(`${m}-01T00:00:00Z`);
const PLAN_NAMES: Record<string, string> = { FREE: "Free", PRO: "Pro", Trial: "On trial" };

async function Overview() {
  await requireAdmin();
  const [{ totals, gyms }, o] = await Promise.all([getPlatformOverview(), getAdminOverview()]);
  const top = [...gyms].sort((a, b) => b.members - a.members).slice(0, 8);

  const stats: [string, string | number, string][] = [
    ["Gyms", totals.gyms, `${totals.newGymsThisMonth} new this month`],
    ["Accounts", o.accounts, `${o.teamAccounts} on gym teams · ${o.memberLogins} member logins`],
    ["Members", totals.members, `${totals.activeMembers} active`],
    ["Collected by gyms", rupees(totals.collectedThisMonthPaise), "this month"],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Platform overview</h1>
        <p className="text-sm text-slate-500">Everything on Tallyo at a glance.</p>
      </div>

      <section aria-label="Platform totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, note]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{note}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="signups-title" className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 id="signups-title" className="mb-3 text-sm font-semibold text-slate-900">
            New gyms per month
          </h2>
          <ColumnChart
            title="New gyms per month"
            labelHeader="Month"
            valueHeader="New gyms"
            height={160}
            data={o.months.map((m) => ({ label: MONTH.format(monthDate(m.month)), tooltip: MONTH_YEAR.format(monthDate(m.month)), value: m.gyms, display: String(m.gyms) }))}
          />
        </section>
        <section aria-labelledby="plans-title" className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 id="plans-title" className="mb-3 text-sm font-semibold text-slate-900">
            Gyms by plan
          </h2>
          {o.plans.length === 0 ? (
            <p className="text-sm text-slate-500">No gyms yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {o.plans.map((p) => (
                <li key={p.plan}>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-700">{PLAN_NAMES[p.plan] ?? p.plan}</span>
                    <span className="font-semibold tabular-nums text-slate-900">{p.count}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${Math.round((p.count / Math.max(1, totals.gyms)) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="members-month-title" className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 id="members-month-title" className="mb-3 text-sm font-semibold text-slate-900">
          New members per month, all gyms
        </h2>
        <ColumnChart
          title="New members per month, all gyms"
          labelHeader="Month"
          valueHeader="New members"
          height={140}
          data={o.months.map((m) => ({ label: MONTH.format(monthDate(m.month)), tooltip: MONTH_YEAR.format(monthDate(m.month)), value: m.members, display: String(m.members) }))}
        />
      </section>

      <section aria-labelledby="top-title" className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 id="top-title" className="text-sm font-semibold text-slate-900">
            Biggest gyms
          </h2>
          <Link href="/admin/gyms" className="text-sm font-medium text-emerald-700 hover:underline">
            All gyms ({gyms.length})
          </Link>
        </div>
        <GymsTable gyms={top} empty="No gyms yet." />
      </section>
    </div>
  );
}

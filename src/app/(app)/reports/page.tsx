import { Locked } from "@/components/locked";
import { featureBlock, getGymPlan } from "@/lib/plan";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ColumnChart } from "@/components/column-chart";
import { NoAccess, PageSkeleton, rupees } from "@/components/ui";
import { canSeeMoney, getGymContext } from "@/lib/gym";
import { getReport, hourLabel, PEAK_DAYS, REPORT_MONTHS } from "@/lib/reports";

export const metadata: Metadata = { title: "Reports · Tallyo" };

export default function ReportsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Reports />
      </Suspense>
    </div>
  );
}

const MONTH = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" });
const MONTH_YEAR = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const monthDate = (m: string) => new Date(`${m}-01T00:00:00Z`);

async function Reports() {
  const { gym, role } = await getGymContext();
  if (!canSeeMoney(role)) return <NoAccess what="reports" />;
  const block = featureBlock(await getGymPlan(gym.id), "reports");
  if (block) return <Locked feature="reports" block={block} isOwner={role === "OWNER"} />;
  const r = await getReport(gym.id);
  const totalSold = r.plans.reduce((s, p) => s + p.sold, 0);

  const stats: [string, string, string][] = [
    ["Collected", rupees(r.totals.collectedPaise), `last ${REPORT_MONTHS} months`],
    [r.totals.profitPaise < 0 ? "Loss" : "Profit", rupees(Math.abs(r.totals.profitPaise)), "collected minus expenses"],
    ["New members", String(r.totals.newMembers), `last ${REPORT_MONTHS} months`],
    ["Lost members", String(r.totals.lostMembers), "plan ended, not renewed"],
    ["Check-ins", String(r.totals.checkIns), `last ${PEAK_DAYS} days`],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500">How {gym.name} is doing over the last {REPORT_MONTHS} months.</p>
        </div>
        {/* A plain link: the browser downloads the file the route sends. */}
        <a href="/reports/export" download className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
          </svg>
          Download Excel
        </a>
      </div>

      <section aria-label="Report totals" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map(([label, value, note]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
            <p className="text-xs text-slate-500">{note}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="collections-title" className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 id="collections-title" className="mb-3 text-sm font-semibold text-slate-900">
          Collections by month
        </h2>
        <ColumnChart
          title="Money collected per month"
          labelHeader="Month"
          valueHeader="Collected"
          height={200}
          data={r.months.map((m) => ({ label: MONTH.format(monthDate(m.month)), tooltip: MONTH_YEAR.format(monthDate(m.month)), value: m.collectedPaise, display: rupees(m.collectedPaise) }))}
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="members-title" className="rounded-xl border border-slate-200 bg-white">
          <h2 id="members-title" className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
            New and lost members
          </h2>
          {r.totals.newMembers === 0 && r.totals.lostMembers === 0 ? (
            <p className="px-4 py-6 text-sm text-slate-500">Nobody joined or left in the last {REPORT_MONTHS} months.</p>
          ) : (
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="New and lost members table">
            <table className="w-full text-sm">
              <caption className="sr-only">New and lost members by month</caption>
              <thead className="text-xs text-slate-500">
                <tr className="border-b border-slate-100">
                  <th scope="col" className="px-4 py-2 text-left font-medium">Month</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">New</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Lost</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...r.months].reverse().map((m) => (
                  <tr key={m.month}>
                    <th scope="row" className="px-4 py-2 text-left font-normal text-slate-700">{MONTH_YEAR.format(monthDate(m.month))}</th>
                    <td className="px-4 py-2 text-right tabular-nums text-slate-900">{m.newMembers}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-slate-900">{m.lostMembers}</td>
                    <td className={`px-4 py-2 text-right tabular-nums font-medium ${m.net > 0 ? "text-green-700" : m.net < 0 ? "text-red-600" : "text-slate-500"}`}>
                      {m.net > 0 ? `+${m.net}` : m.net}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </section>

        <section aria-labelledby="plans-title" className="rounded-xl border border-slate-200 bg-white">
          <h2 id="plans-title" className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
            Plan popularity
          </h2>
          {r.plans.length === 0 ? (
            <p className="px-4 py-6 text-sm text-slate-500">No plans sold in the last {REPORT_MONTHS} months.</p>
          ) : (
            <table className="w-full text-sm">
              <caption className="sr-only">Plans sold in the last {REPORT_MONTHS} months</caption>
              <thead className="text-xs text-slate-500">
                <tr className="border-b border-slate-100">
                  <th scope="col" className="px-4 py-2 text-left font-medium">Plan</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Sold</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Billed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {r.plans.map((p) => {
                  const share = Math.round((p.sold / totalSold) * 100);
                  return (
                    <tr key={p.name} aria-label={p.name}>
                      <th scope="row" className="px-4 py-2 text-left font-normal">
                        <span className="text-slate-900">{p.name}</span>
                        <span className="mt-1 flex items-center gap-2">
                          <span aria-hidden className="h-1.5 w-16 shrink-0 overflow-hidden sm:w-28 rounded-full bg-slate-100">
                            <span className="block h-full rounded-full bg-emerald-600" style={{ width: `${share}%` }} />
                          </span>
                          <span className="whitespace-nowrap text-xs text-slate-500">{share}% of sales</span>
                        </span>
                      </th>
                      <td className="px-4 py-2 text-right tabular-nums text-slate-900">{p.sold}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-slate-900">{rupees(p.billedPaise)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section aria-labelledby="hours-title" className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-3">
          <h2 id="hours-title" className="mb-3 text-sm font-semibold text-slate-900">
            Peak hours <span className="font-normal text-slate-500">· last {PEAK_DAYS} days</span>
          </h2>
          <ColumnChart
            title={`Check-ins by hour of day, last ${PEAK_DAYS} days`}
            labelHeader="Hour"
            valueHeader="Check-ins"
            height={160}
            labelEvery={3}
            data={r.hours.map((h) => ({
              label: hourLabel(h.hour),
              tooltip: `${hourLabel(h.hour, false)} – ${hourLabel((h.hour + 1) % 24, false)}`,
              value: h.count,
              display: `${h.count} check-in${h.count === 1 ? "" : "s"}`,
            }))}
          />
        </section>
        <section aria-labelledby="days-title" className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-2">
          <h2 id="days-title" className="mb-3 text-sm font-semibold text-slate-900">
            Busiest days <span className="font-normal text-slate-500">· last {PEAK_DAYS} days</span>
          </h2>
          <ColumnChart
            title={`Check-ins by weekday, last ${PEAK_DAYS} days`}
            labelHeader="Day"
            valueHeader="Check-ins"
            height={160}
            data={r.weekdays.map((d) => ({ label: d.day, value: d.count, display: `${d.count} check-in${d.count === 1 ? "" : "s"}` }))}
          />
        </section>
      </div>
    </div>
  );
}

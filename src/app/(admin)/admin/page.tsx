import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton, rupees } from "@/components/ui";
import { getPlatformOverview, isPlatformAdmin } from "@/lib/admin";
import { daysFromToday, formatDate, gymDayOf } from "@/lib/dates";
import { getCurrentUser } from "@/lib/gym";

export const metadata: Metadata = { title: "Admin · Tallyo" };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Admin searchParams={searchParams} />
    </Suspense>
  );
}

const RELATIVE = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });

function ago(date: Date | null) {
  if (!date) return "No activity yet";
  const days = -daysFromToday(gymDayOf(date));
  return days <= 0 ? "Today" : RELATIVE.format(-days, "day");
}

async function Admin({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const raw = (await searchParams).q;
  const user = await getCurrentUser();
  // Hide the page entirely from everyone else.
  if (!isPlatformAdmin(user.email)) notFound();
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const { totals, gyms } = await getPlatformOverview(q);

  const stats: [string, string | number][] = [
    ["Gyms", totals.gyms],
    ["New gyms this month", totals.newGymsThisMonth],
    ["Members", totals.members],
    ["Active members", totals.activeMembers],
    ["Collected this month", rupees(totals.collectedThisMonthPaise)],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Platform overview</h1>
        <p className="text-sm text-slate-500">Every gym on Tallyo. Totals only: member details stay with each gym.</p>
      </div>

      <section aria-label="Platform totals" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="gyms-title" className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 id="gyms-title" className="text-sm font-semibold text-slate-900">
            Gyms ({gyms.length})
          </h2>
          <form role="search" className="flex gap-2">
            <label htmlFor="admin-q" className="sr-only">
              Search gyms
            </label>
            <input id="admin-q" name="q" type="search" defaultValue={q} placeholder="Search by gym name" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm" />
            <button className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white">Search</button>
          </form>
        </div>
        {gyms.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">{q ? "No gyms match." : "No gyms yet."}</p>
        ) : (
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Gyms table">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-2 font-medium">Gym</th>
                  <th className="px-4 py-2 font-medium">Owner</th>
                  <th className="px-4 py-2 text-right font-medium">Members</th>
                  <th className="px-4 py-2 text-right font-medium">Active</th>
                  <th className="px-4 py-2 text-right font-medium">Team</th>
                  <th className="px-4 py-2 font-medium">Signed up</th>
                  <th className="px-4 py-2 font-medium">Last activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {gyms.map((g) => (
                  <tr key={g.id} aria-label={g.name}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{g.name}</p>
                      {g.address && <p className="text-xs text-slate-500">{g.address}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-slate-900">{g.ownerName}</p>
                      {g.ownerEmail && <p className="text-xs text-slate-500">{g.ownerEmail}</p>}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-900">{g.members}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-900">{g.activeMembers}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-900">{g.team}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(gymDayOf(g.createdAt))}</td>
                    <td className="px-4 py-3 text-slate-600">{ago(g.lastActivity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

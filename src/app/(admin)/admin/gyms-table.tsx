import Link from "next/link";
import { daysFromToday, formatDate, gymDayOf } from "@/lib/dates";
import type { getPlatformOverview } from "@/lib/admin";

type Gym = Awaited<ReturnType<typeof getPlatformOverview>>["gyms"][number];

const RELATIVE = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });

function ago(date: Date | null) {
  if (!date) return "No activity yet";
  const days = -daysFromToday(gymDayOf(date));
  return days <= 0 ? "Today" : RELATIVE.format(-days, "day");
}

export function PlanBadge({ plan }: { plan: string }) {
  // Fixed dark-theme colours (the theme remaps the standard palette).
  const style = plan === "PRO" ? "bg-[var(--good)]/15 text-[var(--good)]" : plan === "Trial" ? "bg-[var(--warn)]/15 text-[var(--warn)]" : "bg-[var(--tint-2)] text-[var(--ink-2)]";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>{plan === "PRO" ? "Pro" : plan === "FREE" ? "Free" : plan}</span>;
}

/** Gyms with owner, plan, users (team accounts) and members. */
export function GymsTable({ gyms, empty }: { gyms: Gym[]; empty: string }) {
  if (gyms.length === 0) return <p className="px-4 py-8 text-center text-sm text-slate-500">{empty}</p>;
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Gyms table">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="text-xs text-slate-500">
          <tr className="border-b border-slate-100">
            <th className="px-4 py-2 font-medium">Gym</th>
            <th className="px-4 py-2 font-medium">Owner</th>
            <th className="px-4 py-2 font-medium">Plan</th>
            <th className="px-4 py-2 text-right font-medium">Users</th>
            <th className="px-4 py-2 text-right font-medium">Members</th>
            <th className="px-4 py-2 text-right font-medium">Active</th>
            <th className="px-4 py-2 font-medium">Signed up</th>
            <th className="px-4 py-2 font-medium">Last activity</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {gyms.map((g) => (
            <tr key={g.id} aria-label={g.name}>
              <td className="px-4 py-3">
                <Link href={`/admin/gyms/${g.id}`} className="font-medium text-slate-900 hover:underline">
                  {g.name}
                </Link>
                {g.address && <p className="text-xs text-slate-500">{g.address}</p>}
              </td>
              <td className="px-4 py-3">
                <p className="text-slate-900">{g.ownerName}</p>
                {g.ownerEmail && <p className="text-xs text-slate-500">{g.ownerEmail}</p>}
              </td>
              <td className="px-4 py-3">
                <PlanBadge plan={g.plan} />
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-900">{g.team}</td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-900">{g.members}</td>
              <td className="px-4 py-3 text-right tabular-nums text-slate-900">{g.activeMembers}</td>
              <td className="px-4 py-3 text-slate-600">{formatDate(gymDayOf(g.createdAt))}</td>
              <td className="px-4 py-3 text-slate-600">{ago(g.lastActivity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

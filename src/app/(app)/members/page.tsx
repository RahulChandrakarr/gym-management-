import { getGymPlan, hasFeature } from "@/lib/plan";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { MemberStatus } from "@/generated/prisma/client";
import { Avatar, PageSkeleton, StatusBadge } from "@/components/ui";
import { daysFromToday, formatDate } from "@/lib/dates";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { listMembers, PAGE_SIZE } from "@/lib/members";

export const metadata: Metadata = { title: "Members · Tallyo" };

export default function MembersPage({ searchParams }: PageProps<"/members">) {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <MembersList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const FILTERS: { value: MemberStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "EXPIRED", label: "Expired" },
];

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function MembersList({
  searchParams,
}: {
  searchParams: PageProps<"/members">["searchParams"];
}) {
  const params = await searchParams;
  const q = one(params.q)?.trim() ?? "";
  const rawStatus = one(params.status);
  const status = FILTERS.some(
    (f) => f.value === rawStatus && rawStatus !== "ALL",
  )
    ? (rawStatus as MemberStatus)
    : undefined;

  const { gym, role } = await getGymContext();
  const { members, total, counts } = await listMembers(gym.id, { q, status });
  const canImport = canManageMembers(role) && hasFeature(await getGymPlan(gym.id), "import");

  const hrefFor = (s: string) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (s !== "ALL") sp.set("status", s);
    const qs = sp.toString();
    return qs ? `/members?${qs}` : "/members";
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Members</h1>
          <p className="text-sm text-slate-500">
            {counts.ALL} total · {counts.ACTIVE} active
          </p>
        </div>
        {canManageMembers(role) && (
          <div className="flex gap-2">
            {canImport && <Link
              href="/members/import"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Import
            </Link>}
            <Link
              href="/members/new"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              Add member
            </Link>
          </div>
        )}
      </div>

      <form role="search" className="flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <label htmlFor="q" className="sr-only">
          Search members
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Search by name, phone or email"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
        />
        <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Search
        </button>
      </form>

      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = (status ?? "ALL") === f.value;
          return (
            <Link
              key={f.value}
              href={hrefFor(f.value)}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                active
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {f.label}{" "}
              <span className={active ? "text-slate-300" : "text-slate-400"}>
                {counts[f.value]}
              </span>
            </Link>
          );
        })}
      </nav>

      {members.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          {counts.ALL === 0 ? (
            <>
              <p className="font-medium text-slate-900">No members yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Add your first member to start tracking renewals.
              </p>
            </>
          ) : (
            <>
              <p className="font-medium text-slate-900">No members match</p>
              <p className="mt-1 text-sm text-slate-500">
                Try a different name or number.
              </p>
            </>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
          {members.map((m) => (
            <li key={m.id}>
              <Link
                href={`/members/${m.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50"
              >
                <Avatar name={m.fullName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">
                    {m.fullName}
                  </p>
                  <p className="truncate text-sm text-slate-500">
                    {[m.phone, m.trainerName && `Trainer: ${m.trainerName}`]
                      .filter(Boolean)
                      .join(" · ") || "No phone"}
                  </p>
                </div>
                <div className="hidden text-right sm:block">
                  <PlanEnds planName={m.planName} planEnds={m.planEnds} />
                </div>
                <StatusBadge status={m.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {total > members.length && (
        <p className="text-center text-sm text-slate-500">
          Showing the first {PAGE_SIZE} of {total}. Search to narrow the list.
        </p>
      )}
    </div>
  );
}

function PlanEnds({
  planName,
  planEnds,
}: {
  planName: string | null;
  planEnds: string | null;
}) {
  if (!planEnds) return <p className="text-sm text-slate-400">No plan</p>;
  const days = daysFromToday(planEnds);
  const tone =
    days < 0 ? "text-red-600" : days <= 7 ? "text-amber-600" : "text-slate-600";
  const text =
    days < 0
      ? `Expired ${-days}d ago`
      : days === 0
        ? "Ends today"
        : days <= 7
          ? `Ends in ${days}d`
          : `Ends ${formatDate(planEnds)}`;
  return (
    <div>
      <p className="text-sm text-slate-900">{planName}</p>
      <p className={`text-xs ${tone}`}>{text}</p>
    </div>
  );
}

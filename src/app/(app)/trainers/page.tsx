import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar, PageSkeleton } from "@/components/ui";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { listTrainers } from "@/lib/trainers";

export const metadata: Metadata = { title: "Trainers · Tallyo" };

export default function TrainersPage({ searchParams }: PageProps<"/trainers">) {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <TrainerList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TrainerList({ searchParams }: { searchParams: PageProps<"/trainers">["searchParams"] }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const { gym, role } = await getGymContext();
  const trainers = await listTrainers(gym.id, q);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Trainers</h1>
          <p className="text-sm text-slate-500">{trainers.length} {q ? "found" : "in this gym"}</p>
        </div>
        {canManageMembers(role) && (
          <Link href="/trainers/new" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
            Add trainer
          </Link>
        )}
      </div>

      <form role="search" className="flex gap-2">
        <label htmlFor="trainer-q" className="sr-only">
          Search trainers
        </label>
        <input
          id="trainer-q"
          name="q"
          defaultValue={q}
          placeholder="Search by name, phone or specialization"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
        />
        <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Search</button>
      </form>

      {trainers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium text-slate-900">{q ? "No trainers match" : "No trainers yet"}</p>
          <p className="mt-1 text-sm text-slate-500">{q ? "Try a different search." : "Add trainers to assign them to members."}</p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((t) => (
            <li key={t.id}>
              <Link href={`/trainers/${t.id}`} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-500">
                <Avatar name={t.fullName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{t.fullName}</p>
                  <p className="truncate text-sm text-slate-500">{t.specialization || "General training"}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold tabular-nums text-slate-900">{t.activeMembers}</p>
                  <p className="text-xs text-slate-500">members</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { getPlatformOverview, requireAdmin } from "@/lib/admin";
import { GymsTable } from "../gyms-table";

export const metadata: Metadata = { title: "Gyms · Admin · Tallyo" };

export default function AdminGymsPage({ searchParams }: PageProps<"/admin/gyms">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gyms searchParams={searchParams} />
    </Suspense>
  );
}

async function Gyms({ searchParams }: { searchParams: PageProps<"/admin/gyms">["searchParams"] }) {
  const raw = (await searchParams).q;
  await requireAdmin();
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const { gyms } = await getPlatformOverview(q);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
        <h1 className="text-2xl font-semibold text-slate-900">Gyms</h1>
        <p className="text-sm text-slate-500">Every gym on Tallyo, with its owner, plan, users and members.</p>
        </div>
        <Link href="/admin/gyms/new" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
          New gym
        </Link>
      </div>
      <section aria-labelledby="gyms-title" className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 id="gyms-title" className="text-sm font-semibold text-slate-900">
            Gyms ({gyms.length})
          </h2>
          <form role="search" className="flex w-full gap-2 sm:w-auto">
            <label htmlFor="admin-q" className="sr-only">
              Search gyms
            </label>
            <input id="admin-q" name="q" type="search" defaultValue={q} placeholder="Search by gym name" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm" />
            <button className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white">Search</button>
          </form>
        </div>
        <GymsTable gyms={gyms} empty={q ? "No gyms match." : "No gyms yet."} />
      </section>
    </div>
  );
}

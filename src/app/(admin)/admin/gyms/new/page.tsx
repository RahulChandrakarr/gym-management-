import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import { getTiers } from "@/lib/pricing";
import { CreateGymForm } from "../gym-forms";

export const metadata: Metadata = { title: "New gym · Admin · Tallyo" };

export default function AdminNewGymPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Link href="/admin/gyms" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          ← Gyms
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">New gym</h1>
        <p className="text-sm text-slate-500">Set up a gym for an owner.</p>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <Suspense fallback={<PageSkeleton />}>
          <Form />
        </Suspense>
      </section>
    </div>
  );
}

async function Form() {
  await requireAdmin();
  return <CreateGymForm tiers={await getTiers()} />;
}

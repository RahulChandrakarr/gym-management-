import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { createTrainer } from "../actions";
import { EMPTY_TRAINER } from "../form-types";
import { TrainerForm } from "../trainer-form";

export const metadata: Metadata = { title: "Add trainer · Tallyo" };

export default function NewTrainerPage() {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Link href="/trainers" className="text-sm text-slate-500 hover:text-slate-900">
        ← Trainers
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-semibold text-slate-900">Add trainer</h1>
      <Suspense fallback={<PageSkeleton />}>
        <NewTrainer />
      </Suspense>
    </div>
  );
}

async function NewTrainer() {
  const { role } = await getGymContext();
  if (!canManageMembers(role)) return <p className="text-slate-600">You don&apos;t have permission to add trainers.</p>;
  return <TrainerForm action={createTrainer} initial={EMPTY_TRAINER} submitLabel="Add trainer" cancelHref="/trainers" />;
}

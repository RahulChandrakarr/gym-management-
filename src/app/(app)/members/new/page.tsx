import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { todayISO } from "@/lib/dates";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { listTrainerOptions } from "@/lib/members";
import { createMember } from "../actions";
import { EMPTY_MEMBER } from "../form-types";
import { MemberForm } from "../member-form";

export const metadata: Metadata = { title: "Add member · Tallyo" };

export default function NewMemberPage() {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Link href="/members" className="text-sm text-slate-500 hover:text-slate-900">
        ← Members
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-semibold text-slate-900">Add member</h1>
      <Suspense fallback={<PageSkeleton />}>
        <NewMember />
      </Suspense>
    </div>
  );
}

async function NewMember() {
  const { gym, role } = await getGymContext();
  if (!canManageMembers(role)) return <p className="text-slate-600">You don&apos;t have permission to add members.</p>;
  const trainers = await listTrainerOptions(gym.id);
  return (
    <MemberForm
      action={createMember}
      initial={{ ...EMPTY_MEMBER, joinedOn: todayISO() }}
      trainers={trainers}
      submitLabel="Add member"
      cancelHref="/members"
    />
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { getMember, listTrainerOptions } from "@/lib/members";
import { updateMember } from "../../actions";
import { MemberForm } from "../../member-form";

export const metadata: Metadata = { title: "Edit member · Tallyo" };

export default function EditMemberPage({ params }: PageProps<"/members/[id]/edit">) {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <EditMember params={params} />
      </Suspense>
    </div>
  );
}

async function EditMember({ params }: { params: PageProps<"/members/[id]/edit">["params"] }) {
  const { id } = await params;
  const { gym, role } = await getGymContext();
  const member = await getMember(gym.id, id);
  if (!member) notFound();
  if (!canManageMembers(role)) return <p className="text-slate-600">You don&apos;t have permission to edit members.</p>;
  const trainers = await listTrainerOptions(gym.id);

  return (
    <>
      <Link href={`/members/${member.id}`} className="text-sm text-slate-500 hover:text-slate-900">
        ← {member.fullName}
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-semibold text-slate-900">Edit member</h1>
      <MemberForm
        action={updateMember.bind(null, member.id)}
        initial={{
          fullName: member.fullName,
          phone: member.phone ?? "",
          email: member.email ?? "",
          gender: member.gender ?? "",
          dateOfBirth: member.dateOfBirth ?? "",
          joinedOn: member.joinedOn,
          status: member.status,
          heightCm: member.heightCm?.toString() ?? "",
          weightKg: member.weightKg?.toString() ?? "",
          trainerId: member.trainer?.id ?? "",
          bodyNotes: member.bodyNotes ?? "",
          dietPlan: member.dietPlan ?? "",
        }}
        trainers={trainers}
        submitLabel="Save changes"
        cancelHref={`/members/${member.id}`}
        showStatus
      />
    </>
  );
}

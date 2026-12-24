import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { getTrainer } from "@/lib/trainers";
import { updateTrainer } from "../../actions";
import { TrainerForm } from "../../trainer-form";

export const metadata: Metadata = { title: "Edit trainer · Tallyo" };

export default function EditTrainerPage({ params }: PageProps<"/trainers/[id]/edit">) {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <EditTrainer params={params} />
      </Suspense>
    </div>
  );
}

async function EditTrainer({ params }: { params: PageProps<"/trainers/[id]/edit">["params"] }) {
  const { id } = await params;
  const { gym, role } = await getGymContext();
  const trainer = await getTrainer(gym.id, id);
  if (!trainer) notFound();
  if (!canManageMembers(role)) return <p className="text-slate-600">You don&apos;t have permission to edit trainers.</p>;
  return (
    <>
      <Link href={`/trainers/${trainer.id}`} className="text-sm text-slate-500 hover:text-slate-900">
        ← {trainer.fullName}
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-semibold text-slate-900">Edit trainer</h1>
      <TrainerForm
        action={updateTrainer.bind(null, trainer.id)}
        initial={{
          fullName: trainer.fullName,
          phone: trainer.phone ?? "",
          email: trainer.email ?? "",
          specialization: trainer.specialization ?? "",
        }}
        submitLabel="Save changes"
        cancelHref={`/trainers/${trainer.id}`}
      />
    </>
  );
}

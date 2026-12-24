import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteButton } from "@/components/delete-button";
import { Avatar, Card, Detail, PageSkeleton, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { canDeleteMembers, canManageMembers, getGymContext } from "@/lib/gym";
import { whatsappLink } from "@/lib/members";
import { getTrainer } from "@/lib/trainers";
import { deleteTrainer } from "../actions";

export const metadata: Metadata = { title: "Trainer · Tallyo" };

export default function TrainerPage({ params }: PageProps<"/trainers/[id]">) {
  return (
    <div className="mx-auto w-full max-w-4xl p-4 sm:p-6">
      <Link href="/trainers" className="text-sm text-slate-500 hover:text-slate-900">
        ← Trainers
      </Link>
      <Suspense fallback={<PageSkeleton />}>
        <TrainerProfile params={params} />
      </Suspense>
    </div>
  );
}

async function TrainerProfile({ params }: { params: PageProps<"/trainers/[id]">["params"] }) {
  const { id } = await params;
  const { gym, role } = await getGymContext();
  const trainer = await getTrainer(gym.id, id);
  if (!trainer) notFound();

  return (
    <div className="mt-2 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <Avatar name={trainer.fullName} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold text-slate-900">{trainer.fullName}</h1>
          <p className="text-sm text-slate-500">{trainer.specialization || "General training"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {trainer.phone && (
            <a href={whatsappLink(trainer.phone)} target="_blank" rel="noreferrer" className="rounded-lg border border-green-600 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50">
              WhatsApp
            </a>
          )}
          {canManageMembers(role) && (
            <Link href={`/trainers/${trainer.id}/edit`} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800">
              Edit
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Contact">
          <dl>
            <Detail label="Phone">{trainer.phone}</Detail>
            <Detail label="Email">{trainer.email}</Detail>
            <Detail label="Added">{formatDate(trainer.createdAt.toISOString().slice(0, 10))}</Detail>
          </dl>
        </Card>
        <div className="md:col-span-2">
          <Card title={`Assigned members (${trainer.members.length})`}>
            {trainer.members.length === 0 ? (
              <p className="text-sm text-slate-500">No members assigned. Assign a trainer from a member&apos;s edit page.</p>
            ) : (
              <ul className="-mx-2 divide-y divide-slate-100">
                {trainer.members.map((m) => (
                  <li key={m.id}>
                    <Link href={`/members/${m.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
                      <Avatar name={m.fullName} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-slate-900">{m.fullName}</span>
                        <span className="block text-sm text-slate-500">{m.phone ?? "No phone"}</span>
                      </span>
                      <StatusBadge status={m.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {canDeleteMembers(role) && (
        <div className="flex justify-end rounded-xl border border-slate-200 bg-white p-4">
          <DeleteButton
            label="Remove trainer"
            confirmText={`Remove ${trainer.fullName}? Their members will be left without a trainer.`}
            action={deleteTrainer.bind(null, trainer.id)}
          />
        </div>
      )}
    </div>
  );
}

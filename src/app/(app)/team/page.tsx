import Link from "next/link";
import { featureBlock, getGymPlan } from "@/lib/plan";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DeleteButton } from "@/components/delete-button";
import { Avatar, Card, NoAccess, PageSkeleton } from "@/components/ui";
import { formatDate, gymDayOf } from "@/lib/dates";
import { canManageTeam, getGymContext, roleLabel } from "@/lib/gym";
import { listTeam } from "@/lib/team";
import { changeRole, removeFromTeam, revokeInvite } from "./actions";
import { InviteForm } from "./invite-form";

export const metadata: Metadata = { title: "Team · Tallyo" };

export default function TeamPage() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Team />
      </Suspense>
    </div>
  );
}

async function Team() {
  const { gym, role, user } = await getGymContext();
  if (!canManageTeam(role)) return <NoAccess what="the team page" />;
  const block = featureBlock(await getGymPlan(gym.id), "team");
  const { people, invites } = await listTeam(gym.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Team</h1>
        <p className="text-sm text-slate-500">Invite front desk staff and trainers to {gym.name}. They join when they sign in with the invited email.</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-4">
          <Card title={`People (${people.length})`}>
            <ul className="divide-y divide-slate-100">
              {people.map((p) => {
                const name = p.name || p.email || "Team member";
                const me = p.userId === user.id;
                return (
                  <li key={p.userId} className="flex flex-wrap items-center gap-3 py-3">
                    <Avatar name={name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">
                        {name} {me && <span className="text-xs font-normal text-slate-500">(you)</span>}
                      </p>
                      <p className="truncate text-xs text-slate-500">{p.email}</p>
                    </div>
                    {p.role === "OWNER" ? (
                      <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-medium text-white">Owner</span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <form action={changeRole.bind(null, p.userId)} className="flex items-center gap-1">
                          <label htmlFor={`role-${p.userId}`} className="sr-only">
                            Role for {name}
                          </label>
                          <select id={`role-${p.userId}`} name="role" defaultValue={p.role} className="rounded-lg border border-slate-300 px-2 py-1 text-sm">
                            <option value="STAFF">Staff</option>
                            <option value="TRAINER">Trainer</option>
                          </select>
                          <button aria-label={`Save role for ${name}`} className="rounded-lg border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            Save
                          </button>
                        </form>
                        <DeleteButton label={`Remove ${name}`} confirmText={`Remove ${name} from ${gym.name}? They lose access straight away.`} action={removeFromTeam.bind(null, p.userId)} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card title={`Pending invitations (${invites.length})`}>
            {invites.length === 0 ? (
              <p className="py-2 text-sm text-slate-500">No pending invitations.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {invites.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">{i.email}</p>
                      <p className="text-xs text-slate-500">
                        {roleLabel(i.role)} · invited {formatDate(gymDayOf(i.createdAt))} by {i.invitedByName}
                      </p>
                    </div>
                    <form action={revokeInvite.bind(null, i.id)}>
                      <button aria-label={`Cancel invitation for ${i.email}`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        Cancel
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <Card title="Invite someone">
          {block ? (
            <div className="flex flex-col gap-3 text-sm text-slate-600">
              <p>{block === "platform" ? "Team invitations are turned off for now." : "Staff and trainer accounts are on the Pro plan. People already on the team can't sign in until you upgrade, but you can still remove them."}</p>
              {block === "tier" && (
                <Link href="/plan" className="w-fit rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white">
                  See plans
                </Link>
              )}
            </div>
          ) : (
            <InviteForm />
          )}
        </Card>
      </div>
    </div>
  );
}

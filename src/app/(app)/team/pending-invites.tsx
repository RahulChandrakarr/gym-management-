import { connection } from "next/server";
import { getCurrentUser, roleLabel } from "@/lib/gym";
import { pendingInvitesFor } from "@/lib/team";
import { acceptInvite, declineInvite } from "./actions";

/** Invitations for the signed-in person's email, with Join and Decline. Renders nothing when there are none. */
export async function PendingInvites() {
  // Always per person: render at request time (binding the actions below uses random bytes).
  await connection();
  const user = await getCurrentUser();
  const invites = await pendingInvitesFor(user.email);
  if (invites.length === 0) return null;
  return (
    <section aria-labelledby="invites-title" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <h2 id="invites-title" className="text-sm font-semibold text-emerald-900">
        You&apos;ve been invited
      </h2>
      <ul className="mt-2 flex flex-col gap-2">
        {invites.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-white px-3 py-2">
            <p className="min-w-0 flex-1 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">{i.gym.name}</span> invited you as {roleLabel(i.role)}
              <span className="text-slate-500"> · from {i.invitedByName}</span>
            </p>
            <form action={declineInvite.bind(null, i.id)}>
              <button aria-label={`Decline ${i.gym.name}`} className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
                Decline
              </button>
            </form>
            <form action={acceptInvite.bind(null, i.id)}>
              <button aria-label={`Join ${i.gym.name}`} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">
                Join
              </button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}

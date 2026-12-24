import { connection } from "next/server";
import { getCurrentUser } from "@/lib/gym";
import { memberClaimsFor } from "@/lib/portal";
import { claimMembership } from "./actions";

/** "Your gym added you as a member" with a button to connect. Renders nothing when there is nothing to claim. */
export async function MemberClaims() {
  // Always per person: render at request time (binding the actions below uses random bytes).
  await connection();
  const user = await getCurrentUser();
  const claims = await memberClaimsFor(user.email);
  if (claims.length === 0) return null;
  return (
    <section aria-labelledby="claims-title" className="rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 id="claims-title" className="text-sm font-semibold text-sky-900">
        Your gym added you as a member
      </h2>
      <ul className="mt-2 flex flex-col gap-2">
        {claims.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-white px-3 py-2">
            <p className="min-w-0 flex-1 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">{c.gym.name}</span> has a membership for {c.fullName}
            </p>
            <form action={claimMembership.bind(null, c.id)}>
              <button aria-label={`Open my ${c.gym.name} membership`} className="rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-sky-700">
                This is me
              </button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}

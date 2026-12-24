import { Locked } from "@/components/locked";
import { featureBlock, getGymPlan, hasFeature } from "@/lib/plan";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar, NoAccess, PageSkeleton } from "@/components/ui";
import { type FollowUp, getFollowUps } from "@/lib/followups";
import { daysFromToday, formatDate } from "@/lib/dates";
import { canFollowUp, getGymContext } from "@/lib/gym";
import { stageLabel } from "@/lib/lead-options";
import { dueLeads, leadMessage } from "@/lib/leads";
import { whatsappLink } from "@/lib/members";
import { markFollowedUp } from "./actions";

export const metadata: Metadata = { title: "Follow-ups · Tallyo" };

export default function FollowUpsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <FollowUps />
      </Suspense>
    </div>
  );
}

const SECTIONS = [
  { key: "expiring", title: "Expiring in 7 days", empty: "No memberships end this week.", tone: "text-amber-600", dot: "bg-amber-500" },
  { key: "expired", title: "Expired", empty: "No recently expired memberships.", tone: "text-red-600", dot: "bg-red-500" },
  { key: "dues", title: "Dues pending", empty: "Nobody owes anything.", tone: "text-red-600", dot: "bg-rose-500" },
  { key: "absent", title: "Not visiting (10+ days)", empty: "Everyone with a plan has visited recently.", tone: "text-slate-600", dot: "bg-slate-400" },
] as const;

async function FollowUps() {
  const { gym, role } = await getGymContext();
  if (!canFollowUp(role)) return <NoAccess what="follow-ups" />;
  const plan = await getGymPlan(gym.id);
  const block = featureBlock(plan, "followups");
  if (block) return <Locked feature="followups" block={block} isOwner={role === "OWNER"} />;
  const [lists, leads] = await Promise.all([getFollowUps(gym.id, gym.name), hasFeature(plan, "leads") ? dueLeads(gym.id) : Promise.resolve([])]);
  const manage = canFollowUp(role);
  const pending = SECTIONS.reduce((n, s) => n + lists[s.key].filter((f) => !f.contactedToday).length, 0) + leads.length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Follow-ups</h1>
        <p className="text-sm text-slate-500">
          {pending === 0 ? "You're all caught up for today." : `${pending} to contact today. Tap Remind to open WhatsApp with a ready message.`}
        </p>
      </div>

      <nav aria-label="Sections" className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <a key={s.key} href={`#${s.key}`} className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
            <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden />
            {s.title} <span className="text-slate-400">{lists[s.key].length}</span>
          </a>
        ))}
      </nav>

      {leads.length > 0 && (
        <section id="leads" aria-labelledby="leads-title" className="scroll-mt-20 rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <h2 id="leads-title" className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <span className="h-2 w-2 rounded-full bg-sky-500" aria-hidden />
              Leads to call ({leads.length})
            </h2>
            <Link href="/leads" className="text-xs font-medium text-emerald-700 hover:underline">
              All leads
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {leads.map((l) => {
              const late = daysFromToday(l.followUpOn) < 0;
              return (
                <li key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <Avatar name={l.name} />
                  <Link href={`/leads#lead-${l.id}`} className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-slate-900">{l.name}</span>
                    <span className={`block text-xs ${late ? "text-red-600" : "text-amber-600"}`}>
                      {stageLabel(l.status)} · {late ? `was due ${formatDate(l.followUpOn)}` : "call today"}
                    </span>
                  </Link>
                  {l.phone && (
                    <a
                      href={whatsappLink(l.phone, leadMessage(l.name, gym.name, l.status))}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Message ${l.name} on WhatsApp`}
                      className="rounded-lg border border-green-600 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
                    >
                      WhatsApp
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {SECTIONS.map((s) => (
          <section key={s.key} id={s.key} aria-labelledby={`${s.key}-title`} className="scroll-mt-20 rounded-xl border border-slate-200 bg-white">
            <h2 id={`${s.key}-title`} className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
              <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden />
              {s.title} ({lists[s.key].length})
            </h2>
            {lists[s.key].length === 0 ? (
              <p className="px-4 py-6 text-sm text-slate-500">{s.empty}</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {lists[s.key].map((f) => (
                  <Row key={`${s.key}-${f.memberId}`} f={f} tone={s.tone} manage={manage} />
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}

function Row({ f, tone, manage }: { f: FollowUp; tone: string; manage: boolean }) {
  return (
    <li className={`flex flex-wrap items-center gap-3 px-4 py-3 ${f.contactedToday ? "opacity-60" : ""}`}>
      <Avatar name={f.fullName} />
      <Link href={`/members/${f.memberId}`} className="min-w-0 flex-1">
        <span className="block truncate font-medium text-slate-900">{f.fullName}</span>
        <span className={`block text-xs ${tone}`}>{f.detail}</span>
      </Link>
      {f.contactedToday ? (
        <span className="text-xs font-medium text-green-700">Contacted today</span>
      ) : (
        <div className="flex gap-2">
          {f.phone ? (
            <a
              href={whatsappLink(f.phone, f.message)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Remind ${f.fullName} on WhatsApp`}
              className="rounded-lg border border-green-600 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
            >
              Remind
            </a>
          ) : (
            <span className="self-center text-xs text-slate-400">No phone</span>
          )}
          {manage && (
            <form action={markFollowedUp.bind(null, f.memberId)}>
              <button aria-label={`Mark ${f.fullName} as contacted`} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800">
                Done
              </button>
            </form>
          )}
        </div>
      )}
    </li>
  );
}

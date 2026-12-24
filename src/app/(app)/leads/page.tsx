import { Locked } from "@/components/locked";
import { featureBlock, getGymPlan } from "@/lib/plan";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DeleteButton } from "@/components/delete-button";
import { Avatar, NoAccess, PageSkeleton } from "@/components/ui";
import type { LeadStatus } from "@/generated/prisma/client";
import { addDays, daysFromToday, formatDate, todayISO } from "@/lib/dates";
import { canFollowUp, getGymContext } from "@/lib/gym";
import { LEAD_STAGES, OPEN_STAGES, sourceLabel, stageLabel } from "@/lib/lead-options";
import { type LeadItem, leadMessage, listLeads } from "@/lib/leads";
import { whatsappLink } from "@/lib/members";
import { convertLead, deleteLead, updateLead } from "./actions";
import { LeadForm } from "./lead-form";

export const metadata: Metadata = { title: "Leads · Tallyo" };

export default function LeadsPage({ searchParams }: PageProps<"/leads">) {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Leads searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const FILTERS = [{ value: "OPEN", label: "Open" }, ...LEAD_STAGES.map((s) => ({ value: s.value, label: s.short }))];

function followUpText(iso: string) {
  const d = daysFromToday(iso);
  if (d < 0) return { text: `Overdue · ${formatDate(iso)}`, tone: "text-red-600" };
  if (d === 0) return { text: "Call today", tone: "text-amber-600" };
  if (d === 1) return { text: "Call tomorrow", tone: "text-slate-600" };
  return { text: `Call on ${formatDate(iso)}`, tone: "text-slate-600" };
}

async function Leads({ searchParams }: { searchParams: PageProps<"/leads">["searchParams"] }) {
  const raw = (await searchParams).stage;
  const { gym, role } = await getGymContext();
  if (!canFollowUp(role)) return <NoAccess what="leads" />;
  const block = featureBlock(await getGymPlan(gym.id), "leads");
  if (block) return <Locked feature="leads" block={block} isOwner={role === "OWNER"} />;
  const requested = Array.isArray(raw) ? raw[0] : raw;
  const stage = (FILTERS.some((f) => f.value === requested) ? requested : "OPEN") as LeadStatus | "OPEN";
  const { leads, counts, open, due } = await listLeads(gym.id, stage);
  const today = todayISO();
  const joinedRate = counts.JOINED + counts.LOST > 0 ? Math.round((counts.JOINED / (counts.JOINED + counts.LOST)) * 100) : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Leads</h1>
        <p className="text-sm text-slate-500">
          People who asked about joining. {due.length > 0 ? `${due.length} to call today.` : open > 0 ? "No calls due today." : "Add your first enquiry below."}
        </p>
      </div>

      <section aria-label="Lead pipeline" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {LEAD_STAGES.map((s) => (
          <div key={s.value} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <span aria-hidden className={`h-2 w-2 rounded-full ${s.dot}`} />
              {s.label}
            </p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{counts[s.value]}</p>
            {s.value === "JOINED" && joinedRate !== null && <p className="text-xs text-slate-500">{joinedRate}% of closed leads</p>}
          </div>
        ))}
      </section>

      <section aria-labelledby="add-lead-title" className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 id="add-lead-title" className="mb-3 text-sm font-semibold text-slate-900">
          Add an enquiry
        </h2>
        <LeadForm defaultFollowUp={addDays(today, 1)} />
      </section>

      {due.length > 0 && (
        <section aria-labelledby="due-title" className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <h2 id="due-title" className="text-sm font-semibold text-amber-900">
            Call today ({due.length})
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {due.map((d) => (
              <li key={d.id}>
                <a href={`#lead-${d.id}`} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm text-slate-800 ring-1 ring-amber-300">
                  {d.name}
                  {d.followUpOn < today && <span className="text-xs text-red-600">overdue</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="leads-title" className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <h2 id="leads-title" className="text-sm font-semibold text-slate-900">
            {stage === "OPEN" ? "Open leads" : stageLabel(stage)} ({leads.length})
          </h2>
          <nav aria-label="Lead stages" className="flex flex-wrap gap-1">
            {FILTERS.map((f) => (
              <Link
                key={f.value}
                href={f.value === "OPEN" ? "/leads" : `/leads?stage=${f.value}`}
                aria-current={stage === f.value ? "page" : undefined}
                className="rounded-full px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 aria-[current=page]:bg-[#f26b1d] aria-[current=page]:text-white aria-[current=page]:ring-[#f26b1d]"
              >
                {f.label}
              </Link>
            ))}
          </nav>
        </div>
        {leads.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">{stage === "OPEN" ? "No open leads. New enquiries you add show up here." : `No leads marked ${stageLabel(stage).toLowerCase()}.`}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {leads.map((l) => (
              <LeadRow key={l.id} lead={l} gymName={gym.name} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function LeadRow({ lead: l, gymName }: { lead: LeadItem; gymName: string }) {
  const open = (OPEN_STAGES as readonly string[]).includes(l.status);
  const follow = open && l.followUpOn ? followUpText(l.followUpOn) : null;
  return (
    <li id={`lead-${l.id}`} aria-label={l.name} className="flex scroll-mt-20 flex-col gap-3 px-4 py-4 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={l.name} />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-900">{l.name}</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{stageLabel(l.status)}</span>
          </p>
          <p className="truncate text-xs text-slate-500">
            {[l.phone, sourceLabel(l.source), l.interest].filter(Boolean).join(" · ")}
          </p>
          <p className="text-xs text-slate-500">
            {follow ? <span className={`font-medium ${follow.tone}`}>{follow.text}</span> : open ? "No follow-up date" : null}
            {open && " · "}Added {formatDate(l.createdAt.toISOString().slice(0, 10))}
            {l.createdByName && ` by ${l.createdByName}`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {l.phone && open && (
          <a
            href={whatsappLink(l.phone, leadMessage(l.name, gymName, l.status))}
            target="_blank"
            rel="noreferrer"
            aria-label={`Message ${l.name} on WhatsApp`}
            className="rounded-lg border border-green-600 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
          >
            WhatsApp
          </a>
        )}
        {open && (
          <form action={updateLead.bind(null, l.id)} className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor={`stage-${l.id}`}>
              Stage for {l.name}
            </label>
            <select id={`stage-${l.id}`} name="status" defaultValue={l.status} className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs">
              {[...OPEN_STAGES, "LOST" as const].map((s) => (
                <option key={s} value={s}>
                  {stageLabel(s)}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor={`follow-${l.id}`}>
              Follow up on for {l.name}
            </label>
            <input id={`follow-${l.id}`} name="followUpOn" type="date" defaultValue={l.followUpOn ?? ""} className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs" />
            <button aria-label={`Save ${l.name}`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              Save
            </button>
          </form>
        )}
        {l.status === "JOINED" && l.memberId ? (
          <Link href={`/members/${l.memberId}`} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            View member
          </Link>
        ) : l.status !== "JOINED" ? (
          <form action={convertLead.bind(null, l.id)}>
            <button aria-label={`Mark ${l.name} as joined`} className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">
              Mark joined
            </button>
          </form>
        ) : null}
        <DeleteButton text="Delete" label={`Delete lead ${l.name}`} confirmText={`Delete the lead for ${l.name}? This can't be undone.`} action={deleteLead.bind(null, l.id)} />
      </div>
    </li>
  );
}

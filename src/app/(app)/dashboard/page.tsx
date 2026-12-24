import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ColumnChart } from "@/components/column-chart";
import { rupees } from "@/components/ui";
import { getDashboard } from "@/lib/dashboard";
import { daysFromToday, formatDate, todayISO } from "@/lib/dates";
import { canFollowUp, canManageMembers, canMarkAttendance, canSeeMoney, getGymContext, roleLabel } from "@/lib/gym";
import { whatsappLink } from "@/lib/members";
import { PendingInvites } from "../team/pending-invites";

export const metadata: Metadata = { title: "Dashboard · Tallyo" };

// Dark dashboard palette. Chart series orange (#e76624) is validated against the card colour.
const CARD = "rounded-2xl border border-[var(--line)] bg-[var(--surface)]";

export default function DashboardPage() {
  return (
    <div className="-mb-20 flex-1 bg-[var(--bg)] pb-20 text-[var(--ink)] md:mb-0 md:pb-0">
      <div className="mx-auto w-full max-w-7xl p-4 sm:p-6">
        <Suspense fallback={<DarkSkeleton />}>
          <Dashboard />
        </Suspense>
      </div>
    </div>
  );
}

function DarkSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4" aria-busy>
      <div className="h-48 rounded-2xl bg-[var(--tint)]" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-[var(--tint)]" />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-[var(--tint)]" />
    </div>
  );
}

const ICONS = {
  members: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0",
  checkin: "M4 5h16v14H4zM4 9h16M9 13l2 2 4-4",
  money: "M3 7h18v10H3zM3 11h18M7 15h3",
  clock: "M12 8v4l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
};

function Icon({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** Change against an earlier period, shown with an arrow and words so it never relies on colour alone. */
function Delta({ now, before, label }: { now: number; before: number; label: string }) {
  const diff = now - before;
  if (diff === 0) return <span className="text-[var(--muted)]">Same as {label}</span>;
  const up = diff > 0;
  return (
    <span className={up ? "text-[var(--good)]" : "text-[var(--bad)]"}>
      <span aria-hidden>{up ? "↑" : "↓"}</span> {up ? "+" : "−"}
      {Math.abs(diff)} vs {label}
    </span>
  );
}

function Stat({ label, value, icon, note, accent }: { label: string; value: string | number; icon: string; note?: ReactNode; accent?: boolean }) {
  return (
    <div className={`${CARD} flex flex-col gap-2 p-5`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-[var(--ink-2)]">{label}</p>
        <span className={`rounded-lg p-1.5 ${accent ? "bg-[#f26b1d]/15 text-[var(--accent-ink)]" : "bg-[var(--tint)] text-[var(--muted)]"}`}>
          <Icon d={icon} className="h-4 w-4" />
        </span>
      </div>
      <p className="text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      {note && <p className="text-xs text-[var(--muted)]">{note}</p>}
    </div>
  );
}

function Panel({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={`${CARD} flex flex-col p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const MONTH = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "UTC" });
const MONTH_YEAR = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const WEEKDAY = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const LONG_DATE = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function hourLabel(h: number, short = true) {
  const suffix = h < 12 ? (short ? "a" : " am") : short ? "p" : " pm";
  const n = h % 12 === 0 ? 12 : h % 12;
  return `${n}${suffix}`;
}

async function Dashboard() {
  const { gym, user, role } = await getGymContext();
  const d = await getDashboard(gym.id);
  const money = canSeeMoney(role);
  const followUp = canFollowUp(role);
  const today = todayISO();
  const first = user.name.split(" ")[0] || "there";

  const headline =
    d.expiringCount > 0
      ? `${d.expiringCount} membership${d.expiringCount === 1 ? " ends" : "s end"} this week. A quick reminder keeps them coming.`
      : money && d.duesCount > 0
        ? `${rupees(d.duesPaise)} is waiting to be collected from ${d.duesCount} member${d.duesCount === 1 ? "" : "s"}.`
        : d.activeMembers === 0
          ? "Add your first members to start tracking your gym."
          : "Everything is on track today. Have a great session!";

  const peak = d.checkInsByHour.reduce((best, h) => (h.count > best.count ? h : best), { hour: 0, count: 0 });
  const renewalPct = d.renewals.ended > 0 ? Math.round((d.renewals.renewed / d.renewals.ended) * 100) : null;

  return (
    <div className="flex flex-col gap-4">
      <PendingInvites />

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Welcome banner */}
        <section className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-gradient-to-br from-[var(--surface-2)] via-[var(--surface)] to-[var(--warm)] p-6 sm:p-8 lg:col-span-2">
          <HeroArt />
          <div className="relative flex flex-col gap-2 md:max-w-[58%]">
            <p className="text-sm text-[var(--muted)]">
              {LONG_DATE.format(new Date(`${today}T00:00:00Z`))} · {gym.name}
              {role !== "OWNER" && ` · ${roleLabel(role)}`}
            </p>
            <h1 className="text-lg font-medium text-[var(--ink-2)]">Hello, {first}</h1>
            <p className="text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">{headline}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {canMarkAttendance(role) && (
                <Link href="/attendance" className="rounded-xl bg-[#f26b1d] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#f26b1d]/20 hover:bg-[#ff7d33]">
                  Mark attendance
                </Link>
              )}
              {canManageMembers(role) && (
                <Link href="/members/new" className="rounded-xl border border-[var(--line-2)] bg-[var(--tint)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--tint-2)]">
                  Add member
                </Link>
              )}
              {followUp && d.expiringCount + d.expiredCount > 0 && (
                <Link href="/follow-ups" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--tint)]">
                  Open follow-ups →
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Busy hours */}
        <Panel title="Busy hours" action={<span className="text-xs text-[var(--muted)]">Last 30 days</span>}>
          <p className="mb-3 text-sm text-[var(--muted)]">
            {peak.count > 0 ? (
              <>
                Busiest around <span className="font-semibold text-[var(--ink)]">{hourLabel(peak.hour, false)}</span> · {d.visitsLast30} check-ins
              </>
            ) : (
              "Check-ins will show here once you mark attendance."
            )}
          </p>
          <ColumnChart
            title="Check-ins by hour of day, last 30 days"
            labelHeader="Hour"
            valueHeader="Check-ins"
            height={130}
            labelEvery={3}
            data={d.checkInsByHour.map((h) => ({
              label: hourLabel(h.hour),
              tooltip: `${hourLabel(h.hour, false)} – ${hourLabel((h.hour + 1) % 24, false)}`,
              value: h.count,
              display: `${h.count} check-in${h.count === 1 ? "" : "s"}`,
            }))}
          />
        </Panel>
      </div>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          label="Active members"
          value={d.activeMembers}
          icon={ICONS.members}
          note={
            <>
              {d.newThisMonth} joined this month · <Delta now={d.newThisMonth} before={d.newLastMonth} label="last month" />
            </>
          }
        />
        <Stat label="Check-ins today" value={d.checkInsToday} icon={ICONS.checkin} accent note={<Delta now={d.checkInsToday} before={d.checkInsYesterday} label="yesterday" />} />
        {money ? (
          <Stat
            label="Collected this month"
            value={rupees(d.collectedThisMonthPaise)}
            icon={ICONS.money}
            accent
            note={d.duesCount ? <span className="text-[var(--warn)]">{`${rupees(d.duesPaise)} due from ${d.duesCount}`}</span> : "No dues"}
          />
        ) : (
          <Stat label="Expired plans" value={d.expiredCount} icon={ICONS.clock} note="Members whose plan has ended" />
        )}
        <Stat label="Expiring in 7 days" value={d.expiringCount} icon={ICONS.clock} note={money ? `${d.expiredCount} already expired` : undefined} />
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        {money ? (
          <Panel title="Collections" action={<span className="text-xs text-[var(--muted)]">Last 6 months</span>} className="lg:col-span-2">
            <ColumnChart
              title="Money collected per month, last 6 months"
              labelHeader="Month"
              valueHeader="Collected"
              height={200}
              data={d.collectionsByMonth.map((m) => {
                const date = new Date(`${m.month}-01T00:00:00Z`);
                return { label: MONTH.format(date), tooltip: MONTH_YEAR.format(date), value: m.paise, display: rupees(m.paise) };
              })}
            />
          </Panel>
        ) : (
          <Panel title="Check-ins" action={<span className="text-xs text-[var(--muted)]">Last 14 days</span>} className="lg:col-span-2">
            <ColumnChart
              title="Check-ins per day, last 14 days"
              labelHeader="Day"
              valueHeader="Check-ins"
              height={200}
              data={d.checkInsByDay.map((c) => {
                const date = new Date(`${c.day}T00:00:00Z`);
                return { label: String(date.getUTCDate()), tooltip: WEEKDAY.format(date), value: c.count, display: `${c.count} check-in${c.count === 1 ? "" : "s"}` };
              })}
            />
          </Panel>
        )}

        <Panel title="Renewal rate" action={<span className="text-xs text-[var(--muted)]">Last 30 days</span>}>
          {renewalPct === null ? (
            <p className="text-sm text-[var(--muted)]">No plans ended in the last 30 days.</p>
          ) : (
            <div className="flex flex-1 flex-col justify-center gap-3">
              <p className="text-5xl font-semibold tabular-nums tracking-tight">{renewalPct}%</p>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--tint-2)]" role="progressbar" aria-label="Renewal rate" aria-valuenow={renewalPct} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-[#e76624]" style={{ width: `${renewalPct}%` }} />
              </div>
              <p className="text-sm text-[var(--muted)]">
                {d.renewals.renewed} of {d.renewals.ended} plans that ended were renewed.
              </p>
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          title="Expiring soon"
          action={
            followUp && (
              <Link href="/follow-ups" className="text-xs font-medium text-[var(--accent-ink)] hover:underline">
                All follow-ups
              </Link>
            )
          }
        >
          {d.expiring.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No memberships end in the next 7 days.</p>
          ) : (
            <ul className="-mx-2 flex flex-col">
              {d.expiring.map((m) => {
                const days = daysFromToday(m.endDate);
                return (
                  <li key={m.memberId} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[0.03]">
                    <DarkAvatar name={m.fullName} />
                    <Link href={`/members/${m.memberId}`} className="min-w-0 flex-1">
                      <p className="truncate font-medium">{m.fullName}</p>
                      <p className="text-xs text-[var(--warn)]">
                        {m.planName} · {days === 0 ? "ends today" : `ends in ${days} day${days === 1 ? "" : "s"}`}
                      </p>
                    </Link>
                    {followUp && m.phone && (
                      <a
                        href={whatsappLink(m.phone, `Hi ${m.fullName}, your ${m.planName} membership at ${gym.name} ends on ${formatDate(m.endDate)}. Reply to renew.`)}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-[var(--good)]/40 px-3 py-1.5 text-xs font-medium text-[var(--good)] hover:bg-[var(--good)]/10"
                      >
                        Remind
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel title="Newest members">
          {d.recent.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No members yet. Add your first member to get started.</p>
          ) : (
            <ul className="-mx-2 flex flex-col">
              {d.recent.map((m) => (
                <li key={m.id}>
                  <Link href={`/members/${m.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[0.03]">
                    <DarkAvatar name={m.fullName} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{m.fullName}</p>
                      <p className="text-xs text-[var(--muted)]">Joined {formatDate(m.joinedOn)}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        m.status === "ACTIVE" ? "bg-[var(--good)]/15 text-[var(--good)]" : m.status === "EXPIRED" ? "bg-[#f87171]/15 text-[var(--bad)]" : "bg-[var(--tint-2)] text-[var(--ink-2)]"
                      }`}
                    >
                      {m.status === "ACTIVE" ? "Active" : m.status === "EXPIRED" ? "Expired" : "Inactive"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}

function DarkAvatar({ name }: { name: string }) {
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join("") || "?";
  return (
    <span aria-hidden className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f26b1d]/15 text-sm font-semibold text-[var(--accent-ink)]">
      {initials}
    </span>
  );
}

/** Decorative dumbbell and pulse line for the welcome banner. */
function HeroArt() {
  return (
    <svg aria-hidden viewBox="0 0 400 260" preserveAspectRatio="xMaxYMid meet" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[40%] opacity-90 md:block">
      <defs>
        <radialGradient id="hero-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f26b1d" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f26b1d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a4f5a" />
          <stop offset="100%" stopColor="#24272e" />
        </linearGradient>
      </defs>
      <circle cx="250" cy="130" r="140" fill="url(#hero-glow)" />
      <g transform="rotate(-22 250 130)">
        <rect x="150" y="124" width="200" height="12" rx="6" fill="#5b616d" />
        <rect x="128" y="86" width="26" height="88" rx="8" fill="url(#hero-metal)" stroke="#f26b1d" strokeOpacity="0.5" />
        <rect x="104" y="98" width="22" height="64" rx="7" fill="url(#hero-metal)" />
        <rect x="346" y="86" width="26" height="88" rx="8" fill="url(#hero-metal)" stroke="#f26b1d" strokeOpacity="0.5" />
        <rect x="374" y="98" width="22" height="64" rx="7" fill="url(#hero-metal)" />
      </g>
      <path d="M60 215 H170 L185 190 L200 238 L218 170 L234 215 H400" fill="none" stroke="#f26b1d" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
    </svg>
  );
}

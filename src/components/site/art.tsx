// Small drawn product mockups for the public pages. Decorative: the text around each one says what it shows.
import { Check, MessageCircle, RotateCcw, Search, Shield, UserPlus } from "lucide-react";

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div aria-hidden className={`rounded-2xl border border-[var(--line-2)] bg-[var(--bg)] p-4 text-sm shadow-xl shadow-black/10 ${className}`}>{children}</div>;
}

export function LeadsArt() {
  const rows = [
    ["Arjun Mehta", "Walk-in · wants PT", "Call today", "bg-[#f26b1d]/15 text-[var(--accent-ink)]"],
    ["Sana Khan", "Instagram · ladies batch", "Trial booked", "bg-[var(--good)]/15 text-[var(--good)]"],
    ["Rohit Patil", "Friend of member", "Follow up Fri", "bg-[var(--tint-2)] text-[var(--ink-2)]"],
    ["Meera Iyer", "Walk-in · yoga", "Joined", "bg-[var(--good)]/15 text-[var(--good)]"],
  ];
  return (
    <Card>
      <div className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-[var(--muted)]">
        <Search className="h-4 w-4" /> Search enquiries
      </div>
      <ul className="mt-3 flex flex-col divide-y divide-[var(--line)]">
        {rows.map(([n, s, tag, c]) => (
          <li key={n} className="flex items-center justify-between gap-3 py-2.5">
            <span className="min-w-0">
              <span className="block truncate font-medium text-[var(--ink)]">{n}</span>
              <span className="block truncate text-xs text-[var(--muted)]">{s}</span>
            </span>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${c}`}>{tag}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function JoinArt() {
  return (
    <Card>
      <p className="flex items-center gap-2 font-semibold text-[var(--ink)]">
        <UserPlus className="h-4 w-4 text-[var(--accent-ink)]" /> New member
      </p>
      <div className="mt-3 grid gap-2">
        {[
          ["Full name", "Arjun Mehta"],
          ["Phone", "98•• ••• 210"],
          ["Plan", "Quarterly · ₹3,000"],
          ["Starts", "Today"],
        ].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-[var(--line)] px-3 py-2">
            <span className="block text-[11px] text-[var(--muted)]">{l}</span>
            <span className="block font-medium text-[var(--ink)]">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-[#f26b1d] py-2 text-center font-semibold text-[#121418]">Add member</div>
    </Card>
  );
}

export function RenewArt() {
  const bars = [62, 70, 66, 78, 84, 91];
  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <p className="font-semibold text-[var(--ink)]">Renewal rate</p>
        <p className="text-2xl font-semibold text-[var(--ink)]">91%</p>
      </div>
      <div className="mt-4 flex h-28 items-end gap-2">
        {bars.map((b, i) => (
          <div key={i} className="flex-1 rounded-t-md bg-[#e76624]" style={{ height: `${b}%`, opacity: 0.45 + i * 0.11 }} />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-[var(--muted)]">
        {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--good)]/12 px-3 py-2 text-xs font-medium text-[var(--good)]">
        <Check className="h-4 w-4" /> 12 renewals this week from reminders
      </p>
    </Card>
  );
}

export function HistoryArt() {
  const rows = [
    ["Today, 7:42 pm", "₹1,500 UPI · Monthly", "Current"],
    ["Today, 7:40 pm", "₹15,000 UPI · reversed: typo", "Reversed"],
    ["Tue, 6:05 pm", "₹1,500 Cash · Monthly", ""],
  ];
  return (
    <Card>
      <p className="font-semibold text-[var(--ink)]">Payment history</p>
      <ol className="mt-3 flex flex-col gap-3 border-l border-[var(--line-2)] pl-4">
        {rows.map(([t, d, tag]) => (
          <li key={t} className="relative">
            <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#f26b1d]" />
            <span className="block text-xs text-[var(--muted)]">{t}</span>
            <span className={`block font-medium ${tag === "Reversed" ? "text-[var(--muted)] line-through" : "text-[var(--ink)]"}`}>{d}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--muted)]">
        <RotateCcw className="h-3.5 w-3.5" /> Nothing is deleted; reversals keep a reason
      </p>
    </Card>
  );
}

export function RolesArt() {
  const rows: [string, string, boolean, boolean][] = [
    ["Owner", "Everything", true, true],
    ["Front desk", "Members, fees", true, false],
    ["Trainer", "Attendance, training", false, false],
  ];
  return (
    <Card>
      <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 gap-y-2.5">
        <span className="text-xs text-[var(--muted)]">Role</span>
        <span className="text-xs text-[var(--muted)]">Money</span>
        <span className="text-xs text-[var(--muted)]">Reports</span>
        {rows.map(([r, s, m, rep]) => (
          <div key={r} className="contents">
            <span>
              <span className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
                <Shield className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                {r}
              </span>
              <span className="block text-xs text-[var(--muted)]">{s}</span>
            </span>
            <span className="text-center">{m ? <Check className="mx-auto h-4 w-4 text-[var(--good)]" /> : <span className="text-[var(--muted)]">–</span>}</span>
            <span className="text-center">{rep ? <Check className="mx-auto h-4 w-4 text-[var(--good)]" /> : <span className="text-[var(--muted)]">–</span>}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function BrandArt() {
  return (
    <Card className="font-mono">
      <p className="text-center font-sans font-bold tracking-wide text-[var(--ink)]">IRON DEN FITNESS</p>
      <p className="text-center text-[11px] text-[var(--muted)]">MG Road, Pune · Receipt R-0142</p>
      <div className="my-3 border-t border-dashed border-[var(--line-2)]" />
      {[
        ["Quarterly plan", "₹3,000"],
        ["Paid (UPI)", "₹3,000"],
        ["Valid till", "24 Mar 2027"],
      ].map(([a, b]) => (
        <p key={a} className="flex justify-between text-xs text-[var(--ink-2)]">
          <span>{a}</span>
          <span>{b}</span>
        </p>
      ))}
      <div className="my-3 border-t border-dashed border-[var(--line-2)]" />
      <p className="flex items-center justify-center gap-1.5 font-sans text-xs text-[var(--good)]">
        <MessageCircle className="h-3.5 w-3.5" /> Sent on WhatsApp
      </p>
    </Card>
  );
}

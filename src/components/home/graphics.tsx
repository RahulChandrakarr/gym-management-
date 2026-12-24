/**
 * Drawn previews of Tallyo for the home page. All data is example data and every
 * graphic is decorative (the surrounding text says the same thing), except the
 * hero figure, which carries a label.
 */
import {
  CalendarCheck,
  Check,
  CheckCheck,
  Dumbbell,
  Home,
  IndianRupee,
  MessageCircle,
  User,
} from "lucide-react";

const ORANGE = "#e76624";

export function HeroVisual() {
  return (
    <figure
      aria-label="Example of the Tallyo dashboard and member app, with example data"
      className="relative mx-auto w-full max-w-xl lg:max-w-none"
    >
      <DashboardCard />
      {/* Phone overlapping the dashboard on wider screens */}
      <div className="absolute -bottom-10 -right-2 hidden w-44 sm:block lg:-right-6 xl:w-48">
        <PhoneFrame>
          <MemberScreen compact />
        </PhoneFrame>
      </div>
      <Toast
        className="-left-3 top-44 hidden sm:flex lg:-left-12"
        delay="0s"
        icon={<IndianRupee aria-hidden className="h-4 w-4" />}
        tone="green"
        title="₹1,500 received"
        text="UPI · Arjun Mehta"
      />
      <Toast
        className="-bottom-6 left-6 hidden sm:flex lg:left-10"
        delay="1.5s"
        icon={<MessageCircle aria-hidden className="h-4 w-4" />}
        tone="orange"
        title="Reminder sent"
        text="3 plans end this week"
      />
    </figure>
  );
}

function Toast({
  className,
  delay,
  icon,
  tone,
  title,
  text,
}: {
  className: string;
  delay: string;
  icon: React.ReactNode;
  tone: "green" | "orange";
  title: string;
  text: string;
}) {
  const toneClass =
    tone === "green"
      ? "bg-[var(--good)]/15 text-[var(--good)]"
      : "bg-[#f26b1d]/15 text-[var(--accent-ink)]";
  return (
    <div
      aria-hidden
      style={{ animationDelay: delay }}
      className={`absolute z-10 items-center gap-3 rounded-2xl border border-[var(--line-2)] bg-[var(--surface-2)]/95 px-3.5 py-2.5 shadow-xl shadow-black/40 backdrop-blur motion-safe:animate-[tallyo-float_6s_ease-in-out_infinite] ${className}`}
    >
      <span
        className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${toneClass}`}
      >
        {icon}
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-semibold text-[var(--ink)]">{title}</span>
        <span className="text-[11px] text-[var(--muted)]">{text}</span>
      </span>
    </div>
  );
}

function DashboardCard() {
  const seats = [
    "AK",
    "BR",
    "CD",
    "DM",
    "EK",
    "FS",
    "GP",
    "HN",
    "IJ",
    "KL",
    "MN",
    "OP",
  ];
  const absent = new Set([2, 4, 7, 10]);
  const bars = [38, 52, 45, 64, 58, 80];
  return (
    <div className="rounded-3xl border border-[var(--line-2)] bg-[var(--surface)] p-4 shadow-2xl shadow-black/50 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--warn)]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--good)]/70" />
        </div>
        <span className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
          Example
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          ["Active", "248", "+12"],
          ["Today", "61", "+8"],
          ["Collected", "₹1.8L", "+14%"],
        ].map(([k, v, d]) => (
          <div key={k} className="rounded-xl bg-white/[0.04] p-2.5 sm:p-3">
            <p className="text-[11px] text-[var(--muted)]">{k}</p>
            <p className="text-base font-semibold sm:text-lg">{v}</p>
            <p className="text-[10px] font-medium text-[var(--good)]">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2 sm:gap-3">
        <div className="col-span-3 rounded-xl bg-white/[0.04] p-3">
          <p className="mb-2 text-[11px] text-[var(--muted)]">
            Attendance · 8 of 12
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {seats.map((s, n) => (
              <span
                key={s}
                className={`flex aspect-square items-center justify-center rounded-t-lg rounded-b-sm text-[10px] font-semibold ${absent.has(n) ? "border border-[var(--line-2)] text-[var(--muted)]" : "bg-[#e76624] text-[#121418]"}`}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="col-span-2 flex flex-col rounded-xl bg-white/[0.04] p-3">
          <p className="mb-2 text-[11px] text-[var(--muted)]">Collections</p>
          <div className="flex flex-1 items-end gap-1">
            {bars.map((h, n) => (
              <span
                key={n}
                className="flex-1 rounded-t-[3px]"
                style={{
                  height: `${h}%`,
                  background: ORANGE,
                  opacity: n === bars.length - 1 ? 1 : 0.6,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f26b1d]/15 text-xs font-semibold text-[var(--accent-ink)]">
          RS
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">Rohan Sharma</p>
          <p className="text-[11px] text-[var(--warn)]">Monthly · ends in 2 days</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-lg border border-[var(--good)]/40 px-2.5 py-1 text-[11px] font-medium text-[var(--good)]">
          <MessageCircle aria-hidden className="h-3 w-3" />
          Remind
        </span>
      </div>
    </div>
  );
}

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[2.2rem] border border-[var(--line-2)] bg-[#0b0d10] p-1.5 shadow-2xl shadow-black/60">
      <div className="relative overflow-hidden rounded-[1.8rem] bg-[var(--bg)]">
        <div
          aria-hidden
          className="absolute left-1/2 top-1.5 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#0b0d10]"
        />
        {children}
      </div>
    </div>
  );
}

/** The member app (/me), drawn. */
export function MemberScreen({ compact = false }: { compact?: boolean }) {
  const days = 18;
  const total = 30;
  const r = 30;
  const c = 2 * Math.PI * r;
  const visits = [3, 4, 2, 5, 4, 3, 5];
  return (
    <div
      aria-hidden
      className={`flex flex-col gap-2.5 px-3 pb-2 ${compact ? "pt-7" : "pt-8"}`}
    >
      <div>
        <p className="text-[9px] text-[var(--muted)]">Good morning</p>
        <p className="text-sm font-semibold text-[var(--ink)]">Hi, Priya</p>
      </div>
      <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface)] p-2.5">
        <svg viewBox="0 0 72 72" className="h-14 w-14 shrink-0 -rotate-90">
          <circle
            cx="36"
            cy="36"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="7"
          />
          <circle
            cx="36"
            cy="36"
            r={r}
            fill="none"
            stroke={ORANGE}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${(c * days) / total} ${c}`}
          />
        </svg>
        <div>
          <p className="text-lg font-semibold leading-none text-[var(--ink)]">
            {days}
          </p>
          <p className="text-[9px] text-[var(--muted)]">days left</p>
          <p className="mt-1 text-[9px] font-medium text-[var(--good)]">
            Quarterly · Active
          </p>
        </div>
      </div>
      <div className="rounded-2xl bg-[var(--surface)] p-2.5">
        <p className="text-[9px] text-[var(--muted)]">Visits this week</p>
        <div className="mt-1.5 flex h-10 items-end gap-1">
          {visits.map((v, n) => (
            <span
              key={n}
              className="flex-1 rounded-t-sm"
              style={{
                height: `${v * 20}%`,
                background: ORANGE,
                opacity: n === visits.length - 1 ? 1 : 0.55,
              }}
            />
          ))}
        </div>
      </div>
      {!compact && (
        <div className="rounded-2xl bg-[var(--surface)] p-2.5">
          <p className="text-[9px] text-[var(--muted)]">Today&apos;s workout</p>
          {["Squats 4 × 10", "Bench press 3 × 8", "Plank 3 × 1 min"].map(
            (w, n) => (
              <p
                key={w}
                className="mt-1 flex items-center gap-1.5 text-[10px] text-[var(--ink)]"
              >
                <span
                  className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded ${n < 2 ? "bg-[var(--good)] text-[#121418]" : "border border-white/20"}`}
                >
                  {n < 2 && <Check className="h-2.5 w-2.5" />}
                </span>
                {w}
              </p>
            ),
          )}
        </div>
      )}
      <div className="mt-1 flex justify-around border-t border-[var(--line)] pt-2 text-[var(--muted)]">
        <Home className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
        <CalendarCheck className="h-3.5 w-3.5" />
        <Dumbbell className="h-3.5 w-3.5" />
        <User className="h-3.5 w-3.5" />
      </div>
    </div>
  );
}

/** Feature card art: a WhatsApp-style reminder. */
export function ReminderArt() {
  return (
    <div
      aria-hidden
      className="flex flex-col gap-2 rounded-2xl bg-[#0f1a14] p-3"
    >
      <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#1f2c24] px-3 py-2 text-[12px] leading-snug text-[#dfe9e2]">
        Hi Rohan, your Monthly plan at Iron Den ends on 26 Dec. Renew to keep
        training. 💪
        <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#8fb59c]">
          10:02 <CheckCheck className="h-3 w-3 text-[#53bdeb]" />
        </span>
      </div>
      <div className="ml-auto max-w-[70%] rounded-2xl rounded-tr-sm bg-[#1d4d36] px-3 py-2 text-[12px] text-[#e6f5ec]">
        Paying on UPI today 👍
        <span className="mt-1 block text-right text-[10px] text-[#9fd1b4]">
          10:05
        </span>
      </div>
    </div>
  );
}

/** Feature card art: a receipt. */
export function ReceiptArt() {
  return (
    <div
      aria-hidden
      className="mx-auto w-full max-w-[15rem] rounded-xl bg-[#f6f2ea] p-3 font-mono text-[10px] text-[#2b2b2b] shadow-lg shadow-black/40 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]"
    >
      <p className="text-center text-[11px] font-bold">IRON DEN FITNESS</p>
      <p className="text-center text-[9px] text-[#666]">
        Receipt #0142 · 23 Dec
      </p>
      <div className="my-2 border-t border-dashed border-[#bbb]" />
      <p className="flex justify-between">
        <span>Quarterly plan</span>
        <span>₹4,500</span>
      </p>
      <p className="flex justify-between">
        <span>Discount</span>
        <span>−₹500</span>
      </p>
      <p className="flex justify-between">
        <span>Paid (UPI)</span>
        <span>₹3,000</span>
      </p>
      <div className="my-2 border-t border-dashed border-[#bbb]" />
      <p className="flex justify-between font-bold">
        <span>Due</span>
        <span>₹1,000</span>
      </p>
    </div>
  );
}

/** Feature card art: a weight trend line. */
export function WeightArt() {
  const pts = [82, 81.4, 81.6, 80.5, 79.8, 79.9, 78.7, 78.1];
  const w = 220;
  const h = 70;
  const min = 77.5;
  const max = 82.5;
  const xy = pts.map(
    (p, i) =>
      [(i / (pts.length - 1)) * w, h - ((p - min) / (max - min)) * h] as const,
  );
  const line = xy
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  return (
    <div aria-hidden className="rounded-2xl bg-white/[0.04] p-3">
      <div className="flex items-baseline justify-between">
        <span className="text-lg font-semibold">78.1 kg</span>
        <span className="text-[11px] font-medium text-[var(--good)]">−3.9 kg</span>
      </div>
      <svg
        viewBox={`-4 -6 ${w + 8} ${h + 12}`}
        className="mt-1 h-20 w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="weight-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={ORANGE} stopOpacity="0.35" />
            <stop offset="1" stopColor={ORANGE} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${line} L${w},${h} L0,${h} Z`} fill="url(#weight-fill)" />
        <path
          d={line}
          fill="none"
          stroke={ORANGE}
          strokeWidth="2"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={xy[xy.length - 1][0]}
          cy={xy[xy.length - 1][1]}
          r="4"
          fill={ORANGE}
          stroke="var(--surface)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

/** Feature card art: a tap-to-mark seat grid, a row of present and absent seats. */
export function SeatsArt() {
  const names = [
    "Aman",
    "Bhavna",
    "Chirag",
    "Divya",
    "Esha",
    "Farhan",
    "Gita",
    "Harsh",
    "Isha",
    "Jay",
    "Kavya",
    "Laksh",
    "Meera",
    "Nikhil",
  ];
  const absent = new Set([2, 5, 9, 12]);
  return (
    <div aria-hidden className="grid grid-cols-5 gap-2 sm:grid-cols-7">
      {names.map((n, i) => (
        <span key={n} className="flex flex-col items-center gap-1">
          <span
            className={`flex aspect-square w-full items-center justify-center rounded-t-xl rounded-b-md text-[11px] font-semibold ${absent.has(i) ? "border border-dashed border-white/20 text-[var(--muted)]" : "bg-[#e76624] text-[#121418]"}`}
          >
            {n.slice(0, 2).toUpperCase()}
          </span>
          <span className="w-full truncate text-center text-[10px] text-[var(--muted)]">
            {n}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Small bar chart for the reports tile. */
export function ReportArt() {
  const months = [
    ["Jul", 55, 30],
    ["Aug", 62, 34],
    ["Sep", 58, 33],
    ["Oct", 70, 36],
    ["Nov", 76, 38],
    ["Dec", 84, 40],
  ] as const;
  return (
    <div aria-hidden className="flex h-24 items-end gap-2">
      {months.map(([m, inc, exp]) => (
        <span key={m} className="flex flex-1 flex-col items-center gap-1">
          <span className="flex h-20 w-full items-end gap-0.5">
            <span
              className="flex-1 rounded-t-[3px]"
              style={{ height: `${inc}%`, background: ORANGE }}
            />
            <span
              className="flex-1 rounded-t-[3px] bg-white/25"
              style={{ height: `${exp}%` }}
            />
          </span>
          <span className="text-[10px] text-[var(--muted)]">{m}</span>
        </span>
      ))}
    </div>
  );
}

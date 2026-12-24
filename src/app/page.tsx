import type { Metadata } from "next";
import Link from "next/link";
import { DEV_AUTH } from "@/lib/auth/dev";

export const metadata: Metadata = {
  title: "Tallyo · Gym management made simple",
  description: "Members, renewals, fees, attendance and WhatsApp follow-ups for your gym, in one place.",
};

// While real sign-up is not connected, local development uses the test sign-in.
const SIGN_IN = DEV_AUTH ? "/dev/login" : "/auth/sign-in";
const SIGN_UP = DEV_AUTH ? "/dev/login" : "/auth/sign-up";

const FEATURES = [
  {
    title: "Tap-to-mark attendance",
    text: "Every member is a seat on one screen. Tap once for present, again for absent. Back-fill any past day.",
    icon: "M4 5h16v14H4zM4 9h16M9 13l2 2 4-4",
  },
  {
    title: "Follow-ups on WhatsApp",
    text: "See who is expiring, expired, owing money or skipping the gym, and send a ready-made reminder in one tap.",
    icon: "M12 8v4l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Payments and receipts",
    text: "Cash, UPI, card or bank, part payments and dues. Print a receipt or share it on WhatsApp.",
    icon: "M3 7h18v10H3zM3 11h18M7 15h3",
  },
  {
    title: "An app for members",
    text: "Members see their plan, days left, visits, payments, diet plan and workouts, and log their own sessions.",
    icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM6 20a6 6 0 0112 0",
  },
  {
    title: "Staff and trainer roles",
    text: "Invite your front desk and trainers. Trainers never see money; only you can change prices or remove members.",
    icon: "M9 11a3 3 0 100-6 3 3 0 000 6zM17 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M14 14.5a6 6 0 017 5.5",
  },
  {
    title: "Plans, renewals and training",
    text: "Monthly, quarterly or custom plans with discounts, renewals that start on time, and a training log per member.",
    icon: "M4 7h16M4 12h16M4 17h10",
  },
];

const STEPS = [
  { n: "1", title: "Create your gym", text: "Add your gym's name and you are in. Add more branches any time." },
  { n: "2", title: "Add plans and members", text: "Set your prices once, then add members and sell them a plan." },
  { n: "3", title: "Run the day", text: "Mark attendance, collect fees and send reminders from one screen." },
];

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
      <span aria-hidden className="inline-block h-6 w-6 rounded-lg bg-[#f26b1d]" />
      Tallyo
    </span>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-[#121418] text-[#eef0f3]">
      <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#121418]/85 backdrop-blur">
        <nav aria-label="Site" className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <div className="hidden items-center gap-6 text-sm text-[#9aa1ac] sm:flex">
            <a href="#features" className="hover:text-white">
              Features
            </a>
            <a href="#how" className="hover:text-white">
              How it works
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Link href={SIGN_IN} className="rounded-xl px-3 py-2 text-sm font-semibold text-[#c9ced6] hover:text-white">
              Sign in
            </Link>
            <Link href={SIGN_UP} className="rounded-xl bg-[#f26b1d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#ff7d33]">
              Start free
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex flex-col">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] h-[36rem] w-[36rem] rounded-full bg-[#f26b1d]/20 blur-3xl" />
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
            <div className="flex flex-col gap-6">
              <p className="w-fit rounded-full border border-[#f26b1d]/30 bg-[#f26b1d]/10 px-3 py-1 text-xs font-semibold text-[#ff8a4c]">Made for gyms in India</p>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                Run your gym from <span className="text-[#ff8a4c]">one screen</span>
              </h1>
              <p className="max-w-lg text-lg text-[#9aa1ac]">
                Members, renewals, fees and attendance in one place, with WhatsApp reminders for anyone who is due. No registers, no spreadsheets.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href={SIGN_UP} className="rounded-xl bg-[#f26b1d] px-6 py-3 font-semibold text-white shadow-lg shadow-[#f26b1d]/25 hover:bg-[#ff7d33]">
                  Start free
                </Link>
                <a href="#features" className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-[#eef0f3] hover:bg-white/10">
                  See what it does
                </a>
              </div>
              <p className="text-sm text-[#9aa1ac]">Works on your phone and your front desk computer.</p>
            </div>
            <ProductPreview />
          </div>
        </section>

        {/* Features */}
        <section id="features" aria-labelledby="features-title" className="scroll-mt-16 border-t border-white/[0.06] py-16 lg:py-24">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 id="features-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Everything the front desk does, in one place
              </h2>
              <p className="mt-3 text-[#9aa1ac]">Built around how Indian gyms actually work: monthly plans, part payments, UPI, and WhatsApp.</p>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <li key={f.title} className="rounded-2xl border border-white/[0.06] bg-[#1b1e24] p-6">
                  <span className="inline-flex rounded-xl bg-[#f26b1d]/15 p-2.5 text-[#ff8a4c]">
                    <Icon d={f.icon} />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#9aa1ac]">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-white/[0.06] py-16 lg:py-24">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <h2 id="how-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Up and running in minutes
            </h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="relative rounded-2xl border border-white/[0.06] bg-[#1b1e24] p-6">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f26b1d] text-sm font-bold text-white">{s.n}</span>
                  <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm text-[#9aa1ac]">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Call to action */}
        <section className="px-4 pb-16 sm:px-6 lg:pb-24">
          <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#f26b1d] to-[#c2410c] p-8 sm:p-12">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight text-white">Ready to put the register away?</h2>
                <p className="mt-2 text-white/85">Set up your gym today. It takes less time than a warm-up.</p>
              </div>
              <Link href={SIGN_UP} className="rounded-xl bg-[#fff] px-6 py-3 font-semibold text-[#c2410c] hover:bg-[#fff7ed]">
                Start free
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-3 px-4 py-8 text-sm text-[#9aa1ac] sm:flex-row sm:items-center sm:px-6">
          <Logo />
          <p>Tallyo · Gym management made simple.</p>
        </div>
      </footer>
    </div>
  );
}

/** A drawn preview of the app (example data), not a screenshot. */
function ProductPreview() {
  const seats = [
    { i: "AK", on: true },
    { i: "BR", on: true },
    { i: "CD", on: false },
    { i: "DM", on: true },
    { i: "EK", on: false },
    { i: "FS", on: true },
    { i: "GP", on: true },
    { i: "HN", on: false },
    { i: "IJ", on: true },
    { i: "KL", on: true },
  ];
  const bars = [38, 52, 45, 64, 58, 80];
  return (
    <figure aria-label="Example of the Tallyo dashboard" className="relative">
      <div className="rounded-3xl border border-white/10 bg-[#1b1e24] p-4 shadow-2xl shadow-black/50 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3ecf8e]/70" />
          </div>
          <span className="text-[10px] uppercase tracking-wider text-[#9aa1ac]">Example</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            ["Active", "248"],
            ["Today", "61"],
            ["Collected", "₹1.8L"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-white/[0.04] p-3">
              <p className="text-[11px] text-[#9aa1ac]">{k}</p>
              <p className="text-lg font-semibold">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-5 gap-3">
          <div className="col-span-3 rounded-xl bg-white/[0.04] p-3">
            <p className="mb-2 text-[11px] text-[#9aa1ac]">Attendance</p>
            <div className="grid grid-cols-5 gap-1.5">
              {seats.map((s, n) => (
                <span
                  key={n}
                  className={`flex aspect-square items-center justify-center rounded-t-lg rounded-b-sm text-[10px] font-semibold ${s.on ? "bg-[#e76624] text-[#121418]" : "border border-white/15 text-[#9aa1ac]"}`}
                >
                  {s.i}
                </span>
              ))}
            </div>
          </div>
          <div className="col-span-2 flex flex-col rounded-xl bg-white/[0.04] p-3">
            <p className="mb-2 text-[11px] text-[#9aa1ac]">Collections</p>
            <div className="flex flex-1 items-end gap-1">
              {bars.map((h, n) => (
                <span key={n} className="flex-1 rounded-t-[3px] bg-[#e76624]" style={{ height: `${h}%`, opacity: n === bars.length - 1 ? 1 : 0.7 }} />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f26b1d]/15 text-xs font-semibold text-[#ff8a4c]">RS</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">Rohan Sharma</p>
            <p className="text-[11px] text-[#fbbf24]">Monthly · ends in 2 days</p>
          </div>
          <span className="rounded-lg border border-[#3ecf8e]/40 px-2.5 py-1 text-[11px] font-medium text-[#3ecf8e]">Remind</span>
        </div>
      </div>
    </figure>
  );
}

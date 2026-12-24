"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Sparkles } from "lucide-react";
import {
  CORE_FEATURES,
  FEATURES,
  TRIAL_DAYS,
  yearlyPerMonthPaise,
  yearlySavingPaise,
  type Tier,
} from "@/lib/features";

function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

/** Pricing cards with a Monthly / Yearly switch. Tiers come from the database (admin-editable). */
export function PricingPlans({
  tiers,
  signUp,
  currentTierId,
}: {
  tiers: Tier[];
  signUp: string;
  /** Inside the app: the gym's tier. Its card says "Your plan"; paid tiers link to signUp (the upgrade steps). */
  currentTierId?: string;
}) {
  const [yearly, setYearly] = useState(false);
  const bestSaving = Math.max(0, ...tiers.map(yearlySavingPaise));
  const featured = tiers.length > 1 ? tiers[tiers.length - 1].id : null;

  return (
    <div className="mt-10 flex flex-col items-center">
      <div
        role="group"
        aria-label="Billing period"
        className="inline-flex rounded-2xl border border-[var(--line-2)] bg-[var(--surface)] p-1 text-sm font-semibold"
      >
        {[
          [false, "Monthly"],
          [true, "Yearly"],
        ].map(([value, label]) => (
          <button
            key={String(label)}
            type="button"
            aria-pressed={yearly === value}
            onClick={() => setYearly(value as boolean)}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 transition-colors ${yearly === value ? "bg-[#f26b1d] text-[#121418]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"}`}
          >
            {label}
            {value && bestSaving > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] ${yearly ? "bg-[var(--bg)]/20 text-[#121418]" : "bg-[var(--good)]/15 text-[var(--good)]"}`}
              >
                Save {rupees(bestSaving)}
              </span>
            )}
          </button>
        ))}
      </div>

      <ul
        className={`mt-10 grid w-full gap-5 ${tiers.length > 1 ? "md:grid-cols-2" : ""} mx-auto max-w-5xl`}
      >
        {tiers.map((t) => {
          const isFeatured = t.id === featured;
          const free = t.monthlyPricePaise === 0 && t.yearlyPricePaise === 0;
          const perMonth = yearly
            ? yearlyPerMonthPaise(t)
            : t.monthlyPricePaise;
          const saving = yearlySavingPaise(t);
          return (
            <li
              key={t.id}
              aria-label={`${t.name} plan`}
              className={`relative flex flex-col rounded-3xl border p-6 sm:p-8 ${isFeatured ? "border-[#f26b1d]/50 bg-gradient-to-b from-[var(--warm)] to-[var(--surface)] shadow-2xl shadow-[#f26b1d]/10" : "border-[var(--line)] bg-[var(--surface)]"}`}
            >
              {isFeatured && (
                <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-[#f26b1d] px-3 py-1 text-xs font-semibold text-[#121418]">
                  <Sparkles aria-hidden className="h-3.5 w-3.5" /> Most popular
                </span>
              )}
              <h3 className="text-xl font-semibold">{t.name}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{t.tagline}</p>
              <p className="mt-6 flex items-end gap-1.5">
                <span className="text-4xl font-semibold tracking-tight sm:text-5xl">
                  {rupees(perMonth)}
                </span>
                <span className="pb-1.5 text-sm text-[var(--muted)]">/ month</span>
              </p>
              <p className="mt-1 h-5 text-sm text-[var(--muted)]">
                {free
                  ? "Free forever"
                  : yearly
                    ? `${rupees(t.yearlyPricePaise)} billed once a year${saving ? `, save ${rupees(saving)}` : ""}`
                    : "Billed monthly, cancel any time"}
              </p>
              {currentTierId === t.id ? (
                <p className="mt-6 rounded-xl border border-[var(--good)]/40 px-5 py-3 text-center font-semibold text-[var(--good)]">
                  Your plan
                </p>
              ) : currentTierId && free ? (
                <p className="mt-6 rounded-xl border border-[var(--line-2)] px-5 py-3 text-center text-sm text-[var(--muted)]">
                  Where your gym goes without Pro
                </p>
              ) : (
                <Link
                  href={signUp}
                  className={`mt-6 rounded-xl px-5 py-3 text-center font-semibold ${isFeatured ? "bg-[#f26b1d] text-[#121418] hover:bg-[#ff7d33]" : "border border-[var(--line-2)] bg-[var(--tint)] text-[var(--ink)] hover:bg-[var(--tint-2)]"}`}
                >
                  {currentTierId
                    ? `Upgrade to ${t.name}`
                    : free
                      ? "Start free"
                      : `Try ${t.name} free for ${TRIAL_DAYS} days`}
                </Link>
              )}
              <ul className="mt-7 flex flex-col gap-3 border-t border-[var(--line)] pt-6 text-sm">
                <Row
                  on
                  text={
                    t.maxMembers === null
                      ? "Unlimited members"
                      : `Up to ${t.maxMembers} members`
                  }
                />
                <Row
                  on
                  text={
                    t.maxBranches === null
                      ? "Unlimited branches"
                      : t.maxBranches === 1
                        ? "1 branch"
                        : `Up to ${t.maxBranches} branches`
                  }
                />
                {CORE_FEATURES.map((c) => (
                  <Row key={c} on text={c} />
                ))}
                {FEATURES.map((f) => (
                  <Row
                    key={f.key}
                    on={t.features.includes(f.key)}
                    text={f.label}
                  />
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      {!currentTierId && (
        <p className="mt-6 max-w-xl text-center text-sm text-[var(--muted)]">
          Prices in Indian rupees. No card needed to start: every new gym gets{" "}
          {TRIAL_DAYS} days of Pro, then stays on Free unless you upgrade.
        </p>
      )}
    </div>
  );
}

function Row({ on, text }: { on: boolean; text: string }) {
  return (
    <li className={`flex items-start gap-2.5 ${on ? "" : "text-[var(--muted)]"}`}>
      {on ? (
        <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--good)]" />
      ) : (
        <Minus aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[#6b7280]" />
      )}
      <span>
        {text}
        {!on && <span className="sr-only"> (not included)</span>}
      </span>
    </li>
  );
}

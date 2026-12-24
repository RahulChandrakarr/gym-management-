"use client";

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
} from "lucide-react";
import { motion } from "motion/react";

/** Arrow keys, Home and End move between tabs (WAI-ARIA tabs pattern). */
function useTabKeys(count: number, setActive: (i: number) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const next =
      e.key === "ArrowRight"
        ? (i + 1) % count
        : e.key === "ArrowLeft"
          ? (i - 1 + count) % count
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? count - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    refs.current[next]?.focus();
  };
  return { refs, onKeyDown };
}

export type Step = {
  tab: string;
  title: string;
  text: string;
  points: string[];
  art: ReactNode;
};

/** "From first enquiry to renewal": one step at a time, with a numbered tab row. */
export function WorkflowTabs({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const { refs, onKeyDown } = useTabKeys(steps.length, setActive);
  const id = useId();
  const s = steps[active];
  return (
    <div className="mt-10">
      <div
        role="tablist"
        aria-label="Steps"
        className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-6 sm:overflow-visible sm:px-0"
      >
        {steps.map((t, i) => (
          <button
            key={t.tab}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className="group flex min-w-28 shrink-0 snap-start flex-col items-start gap-1 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-left transition-colors hover:border-[var(--line-2)] aria-selected:border-[#f26b1d] aria-selected:bg-[var(--warm)]"
          >
            <span className="text-xs font-medium tabular-nums text-[var(--muted)]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="font-semibold text-[var(--ink)]">{t.tab}</span>
            <span
              aria-hidden
              className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--tint-2)]"
            >
              <span
                className={`block h-full rounded-full bg-[#f26b1d] transition-all duration-500 ${i <= active ? "w-full" : "w-0"}`}
              />
            </span>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        className="mt-4 grid items-center gap-8 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10 lg:grid-cols-2"
      >
        <div>
          <p className="text-sm font-medium tabular-nums text-[var(--muted)]">
            {String(active + 1).padStart(2, "0")} /{" "}
            {String(steps.length).padStart(2, "0")}
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {s.title}
          </h3>
          <p className="mt-3 text-[var(--muted)]">{s.text}</p>
          <ul className="mt-5 flex flex-col gap-2.5">
            {s.points.map((p) => (
              <li
                key={p}
                className="flex items-start gap-2 text-[var(--ink-2)]"
              >
                <CircleCheck
                  aria-hidden
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--good)]"
                />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={() =>
                setActive((active - 1 + steps.length) % steps.length)
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-2)] text-[var(--ink)] hover:bg-[var(--tint)]"
              aria-label="Previous step"
            >
              <ChevronLeft aria-hidden className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActive((active + 1) % steps.length)}
              className="inline-flex h-10 items-center gap-1 rounded-xl border border-[var(--line-2)] px-4 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--tint)]"
            >
              Next: {steps[(active + 1) % steps.length].tab}
              <ChevronRight aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="min-w-0">{s.art}</div>
      </div>
    </div>
  );
}

export type ToolGroup = {
  label: string;
  tools: { name: string; replaces: string; tags: string[] }[];
};

/** "A tool for every corner of the gym": grouped cards behind a tab row. */
export function ToolTabs({ groups }: { groups: ToolGroup[] }) {
  const [active, setActive] = useState(0);
  const { refs, onKeyDown } = useTabKeys(groups.length, setActive);
  const id = useId();
  return (
    <div className="mt-10">
      <div
        role="tablist"
        aria-label="Tool groups"
        className="mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-[var(--line-2)] bg-[var(--surface)] p-1.5 [scrollbar-width:none]"
      >
        {groups.map((g, i) => (
          <button
            key={g.label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className="relative shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold sm:px-5 text-[var(--ink-2)] transition-colors hover:text-[var(--ink)] aria-selected:text-[#121418]"
          >
            {i === active && (
              <motion.span
                layoutId="tool-pill"
                aria-hidden
                className="absolute inset-0 rounded-full bg-[#f26b1d] shadow-lg shadow-[#f26b1d]/25"
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className="relative">
              {g.label}{" "}
              <span className="font-normal opacity-80">({g.tools.length})</span>
            </span>
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        className="mt-10"
      >
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {groups[active].tools.map((t, i) => (
            <motion.li
              key={groups[active].label + t.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: i * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group relative rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#f26b1d]/40 hover:shadow-xl hover:shadow-black/10"
            >
              <span
                aria-hidden
                className="absolute right-5 top-5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--muted)] transition-colors group-hover:bg-[#f26b1d] group-hover:text-[#121418]"
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
              <p className="text-xs font-medium tabular-nums text-[var(--muted)]">
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className="mt-3 text-lg font-semibold text-[var(--ink)]">
                {t.name}
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Instead of{" "}
                <span className="text-[var(--ink-2)] line-through decoration-[var(--bad)]/60">
                  {t.replaces}
                </span>
              </p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {t.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md bg-[var(--tint-2)] px-2 py-0.5 text-xs font-medium text-[var(--ink-2)]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-[var(--ink-2)]">
          {label}
        </label>
        <output
          htmlFor={id}
          className="font-semibold tabular-nums text-[var(--ink)]"
        >
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={
          {
            "--fill": `${((value - min) / (max - min)) * 100}%`,
          } as React.CSSProperties
        }
        className="tallyo-range mt-4 w-full"
      />
    </div>
  );
}

/**
 * What lapsed renewals cost a gym, and what reminders could win back. An estimate with its
 * assumption spelled out: reminders bring back half of the members who would otherwise lapse.
 */
export function SavingsCalculator({
  proMonthlyPaise,
}: {
  proMonthlyPaise: number;
}) {
  const [members, setMembers] = useState(150);
  const [fee, setFee] = useState(1200);
  const [lapse, setLapse] = useState(8);
  const [hours, setHours] = useState(6);
  const lapsing = (members * lapse) / 100;
  const wonBack = lapsing / 2;
  const money = wonBack * fee;
  const tallyo = proMonthlyPaise / 100;
  return (
    <div className="mt-10 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col gap-8 rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-7 sm:p-10">
        <Slider
          label="Active members"
          value={members}
          min={20}
          max={1000}
          step={10}
          onChange={setMembers}
          format={(v) => String(v)}
        />
        <Slider
          label="Average monthly fee"
          value={fee}
          min={300}
          max={5000}
          step={100}
          onChange={setFee}
          format={inr}
        />
        <Slider
          label="Members who forget to renew each month"
          value={lapse}
          min={1}
          max={25}
          step={1}
          onChange={setLapse}
          format={(v) => `${v}%`}
        />
        <Slider
          label="Hours a week on registers and calls"
          value={hours}
          min={0}
          max={30}
          step={1}
          onChange={setHours}
          format={(v) => `${v} h`}
        />
      </div>
      <div
        aria-live="polite"
        className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-[2rem] border border-[#f26b1d]/30 bg-gradient-to-br from-[var(--warm)] to-[var(--surface)] p-7 sm:p-10"
      >
        <div>
          <p className="text-sm font-medium text-[var(--muted)]">
            About {Math.round(lapsing)} members a month drift away. Win back
            half with reminders:
          </p>
          <p className="mt-3 text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
            {inr(money)}
            <span className="text-base font-medium text-[var(--muted)]">
              {" "}
              a month
            </span>
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {inr(money * 12)} a year, plus about {hours * 4} hours a month back.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-[var(--tint)] p-4">
            <dt className="text-[var(--muted)]">Tallyo Pro</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">
              {inr(tallyo)}/mo
            </dd>
          </div>
          <div className="rounded-2xl bg-[var(--tint)] p-4">
            <dt className="text-[var(--muted)]">Pays for itself after</dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums">
              {fee >= tallyo
                ? "1 renewal"
                : `${Math.ceil(tallyo / fee)} renewals`}
            </dd>
          </div>
        </dl>
        <p className="text-xs text-[var(--muted)]">
          An estimate, not a promise. It assumes reminders bring back half of
          the members who would otherwise lapse.
        </p>
      </div>
    </div>
  );
}

export type Review = {
  quote: string;
  name: string;
  role: string;
  initials: string;
};

/** A swipeable row of review cards with previous and next buttons. */
export function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const row = useRef<HTMLUListElement>(null);
  const move = (dir: number) => {
    const el = row.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollBy({
      left: dir * Math.min(el.clientWidth * 0.9, 420),
      behavior: reduce ? "auto" : "smooth",
    });
  };
  return (
    <div className="mt-10">
      <ul
        ref={row}
        tabIndex={0}
        aria-label="Reviews"
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 [scrollbar-width:none]"
      >
        {reviews.map((r) => (
          <li
            key={r.quote}
            className="flex w-[85%] shrink-0 snap-start flex-col justify-between gap-6 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:w-[380px]"
          >
            <div>
              <span className="rounded-md bg-[var(--tint-2)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
                Sample review
              </span>
              <blockquote className="mt-4 text-[var(--ink-2)]">
                “{r.quote}”
              </blockquote>
            </div>
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f26b1d]/15 text-sm font-semibold text-[var(--accent-ink)]"
              >
                {r.initials}
              </span>
              <span>
                <span className="block font-semibold text-[var(--ink)]">
                  {r.name}
                </span>
                <span className="block text-sm text-[var(--muted)]">
                  {r.role}
                </span>
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Previous reviews"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-2)] text-[var(--ink)] hover:bg-[var(--tint)]"
        >
          <ChevronLeft aria-hidden className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Next reviews"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-2)] text-[var(--ink)] hover:bg-[var(--tint)]"
        >
          <ChevronRight aria-hidden className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

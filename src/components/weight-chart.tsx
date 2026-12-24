"use client";

import { useState } from "react";
import type { WeightPoint } from "@/lib/weight-types";

const W = 640;
const H = 200;
const PAD = { top: 16, right: 16, bottom: 28, left: 40 };
const DAY = 86_400_000;
const SHORT = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const LONG = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const t = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/**
 * One-series line chart of weight over time: 2px line, 8px markers with a surface ring, a recessive
 * grid, a tooltip on hover or focus per point, and a table view. Dates are spaced by real time.
 * Series colour is the validated dark-surface orange (#e76624 on #1b1e24).
 */
export function WeightChart({ points }: { points: WeightPoint[] }) {
  const [active, setActive] = useState<number | null>(null);
  if (points.length === 0) return null;

  const kgs = points.map((p) => p.kg);
  const span = Math.max(2, Math.max(...kgs) - Math.min(...kgs));
  const lo = Math.floor(Math.min(...kgs) - span * 0.25);
  const hi = Math.ceil(Math.max(...kgs) + span * 0.25);
  const t0 = t(points[0].day);
  const t1 = Math.max(t(points.at(-1)!.day), t0 + DAY);
  const x = (iso: string) => (points.length === 1 ? (PAD.left + W - PAD.right) / 2 : PAD.left + ((t(iso) - t0) / (t1 - t0)) * (W - PAD.left - PAD.right));
  const y = (kg: number) => PAD.top + ((hi - kg) / (hi - lo)) * (H - PAD.top - PAD.bottom);
  const ticks = [lo, (lo + hi) / 2, hi].map((v) => Math.round(v * 10) / 10);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(p.day).toFixed(1)},${y(p.kg).toFixed(1)}`).join(" ");
  const a = active !== null ? points[active] : null;
  const change = points.length > 1 ? Math.round((points.at(-1)!.kg - points[0].kg) * 10) / 10 : null;

  return (
    <div className="flex flex-col gap-2">
      {change !== null && (
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">
            {change > 0 ? "+" : ""}
            {change} kg
          </span>{" "}
          since {LONG.format(new Date(t0))}
        </p>
      )}
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Weight over time, from ${points[0].kg} kg to ${points.at(-1)!.kg} kg`}>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="currentColor" className="text-[var(--line-2)]" strokeDasharray="3 4" />
              <text x={PAD.left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-[var(--muted)] text-[11px]">
                {v}
              </text>
            </g>
          ))}
          {[points[0], points.at(-1)!].filter((p, i, all) => i === 0 || p.day !== all[0].day).map((p, i) => (
            <text key={p.day} x={x(p.day)} y={H - 8} textAnchor={points.length === 1 ? "middle" : i === 0 ? "start" : "end"} className="fill-[var(--muted)] text-[11px]">
              {SHORT.format(new Date(t(p.day)))}
            </text>
          ))}
          <path d={path} fill="none" stroke="#e76624" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => (
            <circle key={p.id} cx={x(p.day)} cy={y(p.kg)} r={active === i ? 6 : 4} fill="#e76624" stroke="var(--surface)" strokeWidth={2} />
          ))}
        </svg>
        {/* Hit targets bigger than the marks, one per point, reachable by keyboard. */}
        <div className="absolute inset-0">
          {points.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={`${LONG.format(new Date(t(p.day)))}: ${p.kg} kg`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-orange-400"
              style={{ left: `${(x(p.day) / W) * 100}%`, top: `${(y(p.kg) / H) * 100}%` }}
            />
          ))}
        </div>
        {a && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-[var(--line-2)] bg-[#24272e] px-3 py-2 text-xs shadow-lg"
            style={{ left: `${(x(a.day) / W) * 100}%`, top: `calc(${(y(a.kg) / H) * 100}% - 10px)` }}
          >
            <p className="font-semibold text-[var(--tip-ink)]">{a.kg} kg</p>
            <p className="text-[var(--tip-muted)]">{LONG.format(new Date(t(a.day)))}</p>
            {a.note && <p className="text-[var(--tip-muted)]">{a.note}</p>}
          </div>
        )}
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-xs text-slate-500">View as table</summary>
        <table className="mt-2 w-full text-left">
          <caption className="sr-only">Weight entries</caption>
          <thead className="text-xs text-slate-500">
            <tr>
              <th scope="col" className="py-1 font-medium">Date</th>
              <th scope="col" className="py-1 text-right font-medium">Weight</th>
            </tr>
          </thead>
          <tbody>
            {[...points].reverse().map((p) => (
              <tr key={p.id} className="border-t border-slate-100">
                <td className="py-1 text-slate-700">{LONG.format(new Date(t(p.day)))}</td>
                <td className="py-1 text-right tabular-nums text-slate-900">{p.kg} kg</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

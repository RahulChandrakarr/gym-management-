"use client";

import { useState } from "react";

export type Column = { label: string; value: number; display: string; tooltip?: string };

/**
 * One-series column chart for the dark dashboard: thin bars with rounded tops on a recessive
 * grid, a hover/focus tooltip per bar, and a table view for exact values.
 * Series colour is the validated dark-surface orange (#e76624 on #1b1e24).
 */
export function ColumnChart({
  title,
  data,
  height = 180,
  labelEvery = 1,
  valueHeader = "Value",
  labelHeader = "Period",
}: {
  title: string;
  data: Column[];
  height?: number;
  labelEvery?: number;
  valueHeader?: string;
  labelHeader?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const empty = data.every((d) => d.value === 0);

  return (
    <div className="flex flex-col gap-2">
      <div className="relative" style={{ height }}>
        {/* Recessive grid: quarter lines, baseline slightly stronger. */}
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <div key={f} aria-hidden className="absolute inset-x-0 border-t border-dashed border-[var(--line)]" style={{ bottom: `${f * 100}%` }} />
        ))}
        <div aria-hidden className="absolute inset-x-0 bottom-0 border-t border-[var(--line-2)]" />

        {empty && <p className="absolute inset-0 flex items-center justify-center text-sm text-[var(--muted)]">No data yet</p>}

        <ul aria-label={title} className="absolute inset-0 flex items-end gap-[2px]" onMouseLeave={() => setActive(null)}>
          {data.map((d, i) => {
            const h = d.value === 0 ? 0 : Math.max(3, (d.value / max) * 100);
            const isActive = active === i;
            return (
              <li
                key={d.label}
                tabIndex={0}
                aria-label={`${d.label}: ${d.display}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="relative flex h-full flex-1 cursor-default items-end justify-center outline-none focus-visible:bg-[var(--tint)]"
              >
                <div
                  className={`w-full max-w-7 rounded-t-[4px] transition-colors ${isActive ? "bg-[#ff8a4c]" : "bg-[#e76624]"}`}
                  style={{ height: `${h}%` }}
                />
                {isActive && (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-[var(--line-2)] bg-[#0e1013] px-2.5 py-1.5 text-xs shadow-lg"
                    style={{ bottom: `calc(${h}% + 4px)`, left: "50%", transform: "translateX(-50%)" }}
                  >
                    <span className="block text-[var(--tip-muted)]">{d.tooltip ?? d.label}</span>
                    <span className="font-semibold text-[var(--tip-ink)]">{d.display}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden className="flex gap-[2px] text-[10px] text-[var(--muted)]">
        {data.map((d, i) => (
          <span key={d.label} className={`flex-1 truncate text-center ${active === i ? "text-[var(--ink)]" : ""}`}>
            {i % labelEvery === 0 ? d.label : ""}
          </span>
        ))}
      </div>
      <details className="text-xs text-[var(--muted)]">
        <summary className="cursor-pointer select-none hover:text-[var(--ink)]">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-[var(--line-2)]">
              <th className="py-1 font-medium">{labelHeader}</th>
              <th className="py-1 text-right font-medium">{valueHeader}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label} className="border-b border-white/5">
                <td className="py-1 text-[var(--ink-2)]">{d.tooltip ?? d.label}</td>
                <td className="py-1 text-right tabular-nums text-[var(--ink)]">{d.display}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

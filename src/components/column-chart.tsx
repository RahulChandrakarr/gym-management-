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
          <div key={f} aria-hidden className="absolute inset-x-0 border-t border-dashed border-white/[0.06]" style={{ bottom: `${f * 100}%` }} />
        ))}
        <div aria-hidden className="absolute inset-x-0 bottom-0 border-t border-white/15" />

        {empty && <p className="absolute inset-0 flex items-center justify-center text-sm text-[#9aa1ac]">No data yet</p>}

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
                className="relative flex h-full flex-1 cursor-default items-end justify-center outline-none focus-visible:bg-white/5"
              >
                <div
                  className={`w-full max-w-7 rounded-t-[4px] transition-colors ${isActive ? "bg-[#ff8a4c]" : "bg-[#e76624]"}`}
                  style={{ height: `${h}%` }}
                />
                {isActive && (
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-white/10 bg-[#0e1013] px-2.5 py-1.5 text-xs shadow-lg"
                    style={{ bottom: `calc(${h}% + 4px)`, left: "50%", transform: "translateX(-50%)" }}
                  >
                    <span className="block text-[#9aa1ac]">{d.tooltip ?? d.label}</span>
                    <span className="font-semibold text-[#eef0f3]">{d.display}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div aria-hidden className="flex gap-[2px] text-[10px] text-[#9aa1ac]">
        {data.map((d, i) => (
          <span key={d.label} className={`flex-1 truncate text-center ${active === i ? "text-[#eef0f3]" : ""}`}>
            {i % labelEvery === 0 ? d.label : ""}
          </span>
        ))}
      </div>
      <details className="text-xs text-[#9aa1ac]">
        <summary className="cursor-pointer select-none hover:text-[#eef0f3]">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr className="border-b border-white/10">
              <th className="py-1 font-medium">{labelHeader}</th>
              <th className="py-1 text-right font-medium">{valueHeader}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.label} className="border-b border-white/5">
                <td className="py-1 text-[#c9ced6]">{d.tooltip ?? d.label}</td>
                <td className="py-1 text-right tabular-nums text-[#eef0f3]">{d.display}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

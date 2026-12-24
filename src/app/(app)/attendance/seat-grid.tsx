"use client";

import { useId, useMemo, useRef, useState } from "react";
import { setAttendance } from "./actions";

type Seat = { id: string; fullName: string; present: boolean; noPlan: boolean };
type Filter = "all" | "present" | "absent";

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join("") || "?"
  );
}

export function SeatGrid({ seats, day, canEdit }: { seats: Seat[]; day: string; canEdit: boolean }) {
  const searchId = useId();
  const [present, setPresent] = useState(() => new Set(seats.filter((s) => s.present).map((s) => s.id)));
  // Saves still in flight per seat. Taps are never blocked; each seat's saves run one after another, so the last tap wins.
  const [pending, setPending] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const queues = useRef(new Map<string, Promise<void>>());

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return seats.filter((s) => {
      if (needle && !s.fullName.toLowerCase().includes(needle)) return false;
      if (filter === "present") return present.has(s.id);
      if (filter === "absent") return !present.has(s.id);
      return true;
    });
  }, [seats, q, filter, present]);

  const presentCount = seats.filter((s) => present.has(s.id)).length;

  function toggle(id: string) {
    if (!canEdit) return;
    const next = !present.has(id);
    const update = (set: Set<string>, add: boolean) => {
      const copy = new Set(set);
      if (add) copy.add(id);
      else copy.delete(id);
      return copy;
    };
    setError("");
    setPresent((s) => update(s, next));
    const track = (by: number) => setPending((p) => ({ ...p, [id]: (p[id] ?? 0) + by }));
    track(1);
    const run = async () => {
      const result = await setAttendance(id, day, next).catch(() => ({ ok: false as const, error: "Couldn't save. Check your connection." }));
      track(-1);
      if (!result.ok) {
        setPresent((s) => update(s, !next));
        setError(result.error);
      }
    };
    const queued = (queues.current.get(id) ?? Promise.resolve()).then(run);
    queues.current.set(id, queued);
  }

  const chips: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All", count: seats.length },
    { key: "present", label: "Present", count: presentCount },
    { key: "absent", label: "Absent", count: seats.length - presentCount },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div role="region" aria-label="Attendance counts" className="grid grid-cols-3 gap-3">
        <Count label="Present" value={presentCount} tone="text-emerald-700" />
        <Count label="Absent" value={seats.length - presentCount} tone="text-slate-700" />
        <Count label="Expected" value={seats.length} tone="text-slate-900" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor={searchId} className="sr-only">
          Search members
        </label>
        <input
          id={searchId}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:max-w-xs"
        />
        <div role="group" aria-label="Show" className="flex gap-2">
          {chips.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={filter === c.key}
              onClick={() => setFilter(c.key)}
              className="rounded-full px-3 py-1 text-sm font-medium text-slate-600 ring-1 ring-slate-200 aria-pressed:bg-slate-900 aria-pressed:text-white aria-pressed:ring-slate-900"
            >
              {c.label} {c.count}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500" aria-hidden>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-emerald-500" /> Present</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-slate-300 bg-white" /> Absent</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" /> Plan ended</span>
        {canEdit && <span>Tap a seat to switch between present and absent.</span>}
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {seats.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
          No active members yet. Add members and sell them a plan to fill the grid.
        </p>
      ) : shown.length === 0 ? (
        <p className="px-1 py-6 text-sm text-slate-500">Nobody matches.</p>
      ) : (
        <ul aria-label="Seats" aria-busy={Object.values(pending).some(Boolean)} className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 sm:gap-3">
          {shown.map((s) => {
            const on = present.has(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${s.fullName}${s.noPlan ? " (plan ended)" : ""}`}
                  disabled={!canEdit}
                  onClick={() => toggle(s.id)}
                  className={`relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-t-2xl rounded-b-md border-2 p-1 text-center transition active:scale-95 disabled:cursor-default ${
                    on ? "border-emerald-600 bg-emerald-500 text-white shadow-sm" : "border-slate-300 bg-white text-slate-700 hover:border-emerald-400"
                  } ${pending[s.id] ? "opacity-70" : ""}`}
                >
                  {s.noPlan && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" aria-hidden />}
                  <span className="text-lg font-semibold leading-none">{initials(s.fullName)}</span>
                  <span className="line-clamp-2 text-[11px] leading-tight">{s.fullName}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Count({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`text-2xl font-semibold ${tone}`}>{value}</p>
    </div>
  );
}

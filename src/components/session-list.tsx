import type { ReactNode } from "react";
import { formatDate } from "@/lib/dates";

type Session = { id: string; day: string; type: string; durationMinutes: number | null; notes: string | null; loggedByName: string };

/** Training sessions, newest first. `action` adds a control (such as delete) to each row. */
export function SessionList({ sessions, you, action }: { sessions: Session[]; you?: string; action?: (s: Session) => ReactNode }) {
  if (sessions.length === 0) return <p className="text-sm text-slate-500">No sessions logged yet.</p>;
  return (
    <ul aria-label="Training log" className="divide-y divide-slate-100 text-sm">
      {sessions.map((s) => (
        <li key={s.id} className="flex items-start gap-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium text-slate-900">{s.type}</span>
              <span className="text-xs text-slate-500">
                {formatDate(s.day)}
                {s.durationMinutes ? ` · ${s.durationMinutes} min` : ""}
              </span>
            </div>
            {s.notes && <p className="whitespace-pre-line text-slate-600">{s.notes}</p>}
            {s.loggedByName && <p className="text-xs text-slate-400">by {s.loggedByName === you ? "you" : s.loggedByName}</p>}
          </div>
          {action?.(s)}
        </li>
      ))}
    </ul>
  );
}

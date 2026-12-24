import { DeleteButton } from "@/components/delete-button";
import { Card } from "@/components/ui";
import { WeightChart } from "@/components/weight-chart";
import { WeightForm } from "@/components/weight-form";
import { formatDate, todayISO } from "@/lib/dates";
import { listWeights } from "@/lib/weight";
import { deleteWeight, logWeight } from "../weight-actions";

/** Weight history on a member's profile: chart, a form to log weight and the latest entries. */
export async function WeightCard({ gymId, memberId, canLog }: { gymId: string; memberId: string; canLog: boolean }) {
  const points = await listWeights(gymId, memberId);
  return (
    <Card title="Weight history">
      <div className="flex flex-col gap-4">
        {points.length === 0 ? <p className="text-sm text-slate-500">No weight logged yet. Log it every week or two to see the trend.</p> : <WeightChart points={points} />}
        {canLog && <WeightForm action={logWeight.bind(null, memberId)} today={todayISO()} lastKg={points.at(-1)?.kg ?? null} />}
        {points.length > 0 && (
          <ul aria-label="Weight entries" className="divide-y divide-slate-100 text-sm">
            {[...points].reverse().slice(0, 6).map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                <span className="text-slate-600">
                  {formatDate(p.day)}
                  {p.note && ` · ${p.note}`}
                  {p.by && <span className="text-slate-400"> · by {p.by}</span>}
                </span>
                <span className="flex items-center gap-2">
                  <span className="tabular-nums font-medium text-slate-900">{p.kg} kg</span>
                  {canLog && <DeleteButton text="Delete" label={`Delete weight ${p.kg} kg on ${formatDate(p.day)}`} confirmText={`Delete the ${p.kg} kg entry?`} action={deleteWeight.bind(null, p.id)} />}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

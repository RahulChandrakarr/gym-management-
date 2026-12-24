import { DeleteButton } from "@/components/delete-button";
import { SessionForm } from "@/components/session-form";
import { SessionList } from "@/components/session-list";
import { Card } from "@/components/ui";
import { formatDate, todayISO } from "@/lib/dates";
import { listSessions, listTrainingTypes } from "@/lib/training";
import { deleteSession, logSession } from "../training-actions";

/** Training log on a member's profile, for owner, staff and trainers. */
export async function TrainingLog({ gymId, memberId, you }: { gymId: string; memberId: string; you: string }) {
  const [groups, sessions] = await Promise.all([listTrainingTypes(gymId), listSessions(gymId, memberId)]);
  return (
    <Card title="Training log">
      <div className="grid gap-6 md:grid-cols-2">
        <SessionForm action={logSession.bind(null, memberId)} groups={groups} today={todayISO()} />
        <SessionList
          sessions={sessions}
          you={you}
          action={(s) => (
            <DeleteButton
              label={`Delete ${s.type} on ${formatDate(s.day)}`}
              confirmText={`Delete this ${s.type} session?`}
              action={deleteSession.bind(null, s.id)}
            />
          )}
        />
      </div>
    </Card>
  );
}

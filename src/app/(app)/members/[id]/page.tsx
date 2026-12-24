import { getGymPlan, hasFeature } from "@/lib/plan";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar, Card, Detail, PageSkeleton, rupees, StatusBadge } from "@/components/ui";
import { ageFrom, daysFromToday, formatDate, todayISO } from "@/lib/dates";
import { canDeleteMembers, canLogTraining, canManageMembers, canSeeMoney, getGymContext } from "@/lib/gym";
import { WeightCard } from "./weight-card";
import { FreezeControls } from "./freeze-controls";
import { sourceLabel } from "@/lib/lead-options";
import { leadForMember } from "@/lib/leads";
import { TrainingLog } from "./training-log";
import { bmiOf, getMember, whatsappLink } from "@/lib/members";
import { listMemberPayments, memberBalance, modeLabel, paymentDay } from "@/lib/payments";
import { deleteMember, setMemberStatus } from "../actions";
import { DeleteButton } from "@/components/delete-button";

export const metadata: Metadata = { title: "Member · Tallyo" };

export default function MemberPage({ params }: PageProps<"/members/[id]">) {
  return (
    <div className="mx-auto w-full max-w-4xl p-4 sm:p-6">
      <Link href="/members" className="text-sm text-slate-500 hover:text-slate-900">
        ← Members
      </Link>
      <Suspense fallback={<PageSkeleton />}>
        <MemberProfile params={params} />
      </Suspense>
    </div>
  );
}

const GENDER_LABEL: Record<string, string> = { MALE: "Male", FEMALE: "Female", OTHER: "Other" };

async function MemberProfile({ params }: { params: PageProps<"/members/[id]">["params"] }) {
  const { id } = await params;
  const { gym, role, user } = await getGymContext();
  const [member, lead] = await Promise.all([getMember(gym.id, id), leadForMember(gym.id, id)]);
  if (!member) notFound();

  const manage = canManageMembers(role);
  const plan = await getGymPlan(gym.id);
  const training = hasFeature(plan, "training");
  const money = canSeeMoney(role);
  const [balance, payments] = money
    ? await Promise.all([memberBalance(gym.id, member.id), listMemberPayments(gym.id, member.id)])
    : [null, []];
  const bmi = bmiOf(member.heightCm, member.weightKg);
  const current = member.memberships[0];
  const daysLeft = current ? daysFromToday(current.endDate) : null;
  const today = todayISO();

  return (
    <div className="mt-2 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <Avatar name={member.fullName} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-slate-900">{member.fullName}</h1>
            <StatusBadge status={member.status} />
          </div>
          <p className="text-sm text-slate-500">Member since {formatDate(member.joinedOn)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {member.phone && (
            <>
              <a href={`tel:${member.phone}`} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Call
              </a>
              <a
                href={whatsappLink(member.phone, `Hi ${member.fullName}, this is ${gym.name}.`)}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-green-600 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
              >
                WhatsApp
              </a>
            </>
          )}
          {manage && (
            <Link href={`/members/${member.id}/edit`} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800">
              Edit
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title="Membership"
          action={
            manage && !current?.frozenOn && (
              <Link href={`/members/${member.id}/membership`} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                {current && daysLeft! >= 0 ? "Renew" : "Add membership"}
              </Link>
            )
          }
        >
          {current ? (
            <dl>
              <Detail label="Plan">{current.planName}</Detail>
              <Detail label="Period">
                {formatDate(current.startDate)} – {formatDate(current.endDate)}
              </Detail>
              {money && <Detail label="Amount">{rupees(current.pricePaise)}</Detail>}
              <Detail label="Status">
                {current.frozenOn ? (
                  <span className="text-sky-600">
                    Frozen since {formatDate(current.frozenOn)} · {-daysFromToday(current.frozenOn)} day{-daysFromToday(current.frozenOn) === 1 ? "" : "s"} so far
                  </span>
                ) : (
                  <span className={daysLeft! < 0 ? "text-red-600" : daysLeft! <= 7 ? "text-amber-600" : "text-green-700"}>
                    {daysLeft! < 0 ? `Expired ${-daysLeft!} days ago` : daysLeft === 0 ? "Ends today" : `${daysLeft} days left`}
                  </span>
                )}
              </Detail>
              {current.frozenOn && current.freezeReason && <Detail label="Reason">{current.freezeReason}</Detail>}
            </dl>
          ) : (
            <p className="text-sm text-slate-500">No membership yet.</p>
          )}
          {current && current.frozenOn && <p className="mt-2 text-xs text-slate-500">When you resume, the end date moves out by the days frozen.</p>}
          {manage && current && (current.frozenOn || (hasFeature(plan, "freeze") && current.startDate <= today && daysLeft! >= 0)) && (
            <FreezeControls membershipId={current.id} frozen={!!current.frozenOn} start={current.startDate} today={today} />
          )}
          {current && current.freezes.length > 0 && (
            <ul aria-label="Freeze history" className="mt-3 border-t border-slate-100 pt-2 text-xs text-slate-500">
              {current.freezes.map((f) => (
                <li key={f.id} className="py-0.5">
                  Paused {formatDate(f.startDate)} – {formatDate(f.endDate)} · {f.days} day{f.days === 1 ? "" : "s"} added
                  {f.reason && ` · ${f.reason}`}
                </li>
              ))}
            </ul>
          )}
          {member.memberships.length > 1 && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">History</h3>
              <ul className="text-sm">
                {member.memberships.slice(1).map((s) => (
                  <li key={s.id} className="flex justify-between gap-3 py-1 text-slate-600">
                    <span>{s.planName}</span>
                    <span className="tabular-nums">
                      {formatDate(s.startDate)} – {formatDate(s.endDate)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        {balance && (
        <Card
          title="Payments"
          action={
            manage && (
              <Link href={`/members/${member.id}/payment`} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                Record payment
              </Link>
            )
          }
        >
          <dl>
            <Detail label="Charged">{rupees(balance.chargedPaise)}</Detail>
            <Detail label="Paid">{rupees(balance.paidPaise)}</Detail>
            <Detail label="Due">
              <span className={balance.duePaise > 0 ? "font-semibold text-red-600" : "text-green-700"}>
                {balance.duePaise > 0 ? rupees(balance.duePaise) : balance.chargedPaise > 0 ? "Paid in full" : "Nil"}
              </span>
            </Detail>
          </dl>
          {payments.length > 0 && (
            <ul className="mt-3 border-t border-slate-100 pt-2 text-sm">
              {payments.map((p) => (
                <li key={p.id}>
                  <Link href={`/receipts/${p.id}`} className="flex justify-between gap-3 rounded px-1 py-1 hover:bg-slate-50">
                    <span className="text-slate-600">
                      #{p.receiptNo} · {formatDate(paymentDay(p.paidAt))} · {modeLabel(p.mode)}
                    </span>
                    <span className={`tabular-nums ${p.reversedAt ? "text-slate-400 line-through" : "font-medium text-slate-900"}`}>{rupees(p.amountPaise)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        )}

        <Card title="Contact and details">
          <dl>
            <Detail label="Phone">{member.phone}</Detail>
            <Detail label="Email">{member.email}</Detail>
            <Detail label="Gender">{member.gender ? GENDER_LABEL[member.gender] : null}</Detail>
            <Detail label="Age">{member.dateOfBirth ? `${ageFrom(member.dateOfBirth)} years` : null}</Detail>
            <Detail label="Joined">{formatDate(member.joinedOn)}</Detail>
            {lead && <Detail label="Came from">{`Enquiry on ${formatDate(lead.createdAt.toISOString().slice(0, 10))} · ${sourceLabel(lead.source)}`}</Detail>}
            <Detail label="Member app">
              {member.appConnected ? (
                <span className="text-green-700">Connected</span>
              ) : member.email ? (
                <span className="text-slate-500">Not yet: they can sign in with {member.email}</span>
              ) : (
                <span className="text-slate-500">Add an email so they can sign in</span>
              )}
            </Detail>
          </dl>
        </Card>

        <Card title="Body and BMI">
          <dl>
            <Detail label="Height">{member.heightCm ? `${member.heightCm} cm` : null}</Detail>
            <Detail label="Weight">{member.weightKg ? `${member.weightKg} kg` : null}</Detail>
            <Detail label="BMI">{bmi ? `${bmi.value} · ${bmi.category}` : null}</Detail>
          </dl>
          {bmi && <BmiBar value={bmi.value} />}
        </Card>

        <Card title="Trainer and activity">
          <dl>
            <Detail label="Trainer">
              {member.trainer ? (
                <Link href={`/trainers/${member.trainer.id}`} className="text-emerald-700 hover:underline">
                  {member.trainer.fullName}
                  {member.trainer.specialization ? ` · ${member.trainer.specialization}` : ""}
                </Link>
              ) : (
                "Not assigned"
              )}
            </Detail>
            <Detail label="Visits">{member.visitCount}</Detail>
            <Detail label="Training sessions">{member.sessionCount}</Detail>
          </dl>
        </Card>

        <Card title="Goals and notes">
          <p className="whitespace-pre-wrap text-sm text-slate-700">{member.bodyNotes || "No notes yet."}</p>
        </Card>

        <Card title="Diet plan">
          <p className="whitespace-pre-wrap text-sm text-slate-700">{member.dietPlan || "No diet plan yet."}</p>
        </Card>
      </div>

      {training && <WeightCard gymId={gym.id} memberId={member.id} canLog={canLogTraining(role)} />}
      {training && canLogTraining(role) && <TrainingLog gymId={gym.id} memberId={member.id} you={user.name} />}

      {manage && (
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <form action={setMemberStatus.bind(null, member.id, member.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")}>
            <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              {member.status === "ACTIVE" ? "Mark inactive" : "Mark active"}
            </button>
          </form>
          {canDeleteMembers(role) && <DeleteButton label="Remove member" confirmText={`Remove ${member.fullName}? This can't be undone.`} action={deleteMember.bind(null, member.id)} />}
        </div>
      )}
    </div>
  );
}

function BmiBar({ value }: { value: number }) {
  // Scale 15 to 35, with bands at 18.5, 25 and 30.
  const pos = Math.min(100, Math.max(0, ((value - 15) / 20) * 100));
  return (
    <div className="mt-3">
      <div className="relative h-2 overflow-hidden rounded-full">
        <div className="absolute inset-y-0 left-0 w-[17.5%] bg-sky-300" />
        <div className="absolute inset-y-0 left-[17.5%] w-[32.5%] bg-green-400" />
        <div className="absolute inset-y-0 left-[50%] w-[25%] bg-amber-300" />
        <div className="absolute inset-y-0 left-[75%] right-0 bg-red-400" />
      </div>
      <div className="relative h-3">
        <span className="absolute -top-0.5 h-3 w-0.5 -translate-x-1/2 bg-slate-900" style={{ left: `${pos}%` }} />
      </div>
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>Under</span>
        <span>Normal</span>
        <span>Over</span>
        <span>Obese</span>
      </div>
    </div>
  );
}

import { getGymPlan, hasFeature } from "@/lib/plan";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, Detail, PageSkeleton, rupees } from "@/components/ui";
import { addDays, daysFromToday, formatDate, todayISO } from "@/lib/dates";
import { getCurrentUser } from "@/lib/gym";
import { bmiOf } from "@/lib/members";
import { modeLabel, paymentDay } from "@/lib/payments";
import { getPortal, PORTAL_DAYS } from "@/lib/portal";
import { quoteOfTheDay } from "@/lib/quotes";
import { SessionForm } from "@/components/session-form";
import { SessionList } from "@/components/session-list";
import { listTrainingTypes } from "@/lib/training";
import { WeightChart } from "@/components/weight-chart";
import { WeightForm } from "@/components/weight-form";
import { logMyWeight, logMyWorkout } from "./actions";
import { MemberClaims } from "./member-claims";

export const metadata: Metadata = { title: "My membership · Tallyo" };

export default function MePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Me />
    </Suspense>
  );
}

async function Me() {
  const user = await getCurrentUser();
  const portal = await getPortal(user.id);
  const today = todayISO();
  const quote = quoteOfTheDay(today);

  if (!portal) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">Hello, {user.name.split(" ")[0] || "there"}</h1>
        <MemberClaims />
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
          No gym membership is connected to {user.email} yet. Ask your gym to add this email to your member profile, then come back here.
        </p>
      </div>
    );
  }

  const plan = await getGymPlan(portal.gymId);
  if (!hasFeature(plan, "memberApp")) {
    return (
      <section aria-labelledby="app-off" className="mx-auto mt-8 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 id="app-off" className="text-lg font-semibold text-slate-900">The member app is not on for your gym</h1>
        <p className="mt-2 text-sm text-slate-500">Your membership is safe. Ask the front desk about your plan, payments and visits.</p>
      </section>
    );
  }
  const training = hasFeature(plan, "training");

  const { member, gym, trainer, memberships, balance, payments, visitedDays, visitsThisMonth, sessions, weights } = portal;
  const groups = await listTrainingTypes(portal.gymId);
  // The plan running today (else the latest one), plus a renewal that has not started yet.
  const current = memberships.find((m) => m.startDate <= today && m.endDate >= today) ?? memberships[0];
  const upcoming = memberships.filter((m) => m.startDate > today).at(-1);
  const daysLeft = current ? daysFromToday(current.endDate) : null;
  const totalDays = current ? daysFromToday(current.endDate) - daysFromToday(current.startDate) + 1 : 0;
  const usedPct = current && totalDays > 0 ? Math.min(100, Math.max(0, Math.round(((totalDays - Math.max(daysLeft!, 0)) / totalDays) * 100))) : 0;
  const bmi = bmiOf(member.heightCm, member.weightKg);
  const calendar = Array.from({ length: PORTAL_DAYS }, (_, i) => addDays(today, i - (PORTAL_DAYS - 1)));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-sm text-slate-500">{gym.name}</p>
        <h1 className="text-2xl font-semibold text-slate-900">Hello, {member.fullName.split(" ")[0]}</h1>
      </div>

      <MemberClaims />

      <figure className="rounded-xl bg-gradient-to-br from-[#c2410c] to-[#7c2d12] p-5 text-white shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-white/95">Today&apos;s quote</p>
        <blockquote className="mt-1 text-lg font-medium leading-snug">“{quote.text}”</blockquote>
        <figcaption className="mt-1 text-sm text-white/95">— {quote.by}</figcaption>
      </figure>

      <Card title="My membership">
        {current ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-lg font-semibold text-slate-900">{current.planName}</p>
              {current.frozenOn ? (
                <p className="text-sm font-medium text-sky-600">On hold since {formatDate(current.frozenOn)}</p>
              ) : (
                <p className={`text-sm font-medium ${daysLeft! < 0 ? "text-red-600" : daysLeft! <= 7 ? "text-amber-600" : "text-green-700"}`}>
                  {daysLeft! < 0 ? `Expired ${-daysLeft!} days ago` : daysLeft === 0 ? "Ends today" : `${daysLeft} days left`}
                </p>
              )}
            </div>
            {current.frozenOn && (
              <p className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800">Your plan is on hold. The days you miss are added back when the gym resumes it.</p>
            )}
            <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Membership used" aria-valuenow={usedPct} aria-valuemin={0} aria-valuemax={100}>
              <div className={`h-full ${daysLeft! < 0 ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${usedPct}%` }} />
            </div>
            <p className="text-sm text-slate-500">
              {formatDate(current.startDate)} – {formatDate(current.endDate)}
            </p>
            {upcoming && upcoming !== current && (
              <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
                Renewed: your next {upcoming.planName} plan starts on {formatDate(upcoming.startDate)}.
              </p>
            )}
            {!upcoming && !current.frozenOn && daysLeft! <= 7 && gym.phone && (
              <p className="text-sm text-slate-600">Renew at the front desk or call {gym.phone}.</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No plan yet. Ask the front desk to start one.</p>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Attendance">
          <p className="text-sm text-slate-600">
            <span className="text-2xl font-semibold text-slate-900">{visitsThisMonth}</span> visits this month
          </p>
          <p className="mt-3 text-xs text-slate-500">Last {PORTAL_DAYS} days</p>
          <ul aria-label={`Visits in the last ${PORTAL_DAYS} days`} className="mt-1 grid grid-cols-7 gap-1.5">
            {calendar.map((day) => {
              const went = visitedDays.has(day);
              return (
                <li
                  key={day}
                  title={`${formatDate(day)}: ${went ? "visited" : "no visit"}`}
                  aria-label={`${formatDate(day)}: ${went ? "visited" : "no visit"}`}
                  className={`aspect-square rounded ${went ? "bg-emerald-500" : "bg-slate-100"} ${day === today ? "ring-2 ring-slate-900 ring-offset-1" : ""}`}
                />
              );
            })}
          </ul>
        </Card>

        <Card title="Payments">
          <dl>
            <Detail label="Paid">{rupees(balance.paidPaise)}</Detail>
            <Detail label="Due">
              <span className={balance.duePaise > 0 ? "font-semibold text-red-600" : "text-green-700"}>
                {balance.duePaise > 0 ? rupees(balance.duePaise) : "Nothing due"}
              </span>
            </Detail>
          </dl>
          {payments.length > 0 && (
            <ul aria-label="Payment history" className="mt-3 border-t border-slate-100 pt-2 text-sm">
              {payments.map((p) => (
                <li key={p.id} className="flex justify-between gap-3 py-1">
                  <span className="text-slate-600">
                    #{p.receiptNo} · {formatDate(paymentDay(p.paidAt))} · {modeLabel(p.mode)}
                  </span>
                  <span className="font-medium tabular-nums text-slate-900">{rupees(p.amountPaise)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Diet plan">
          {member.dietPlan ? (
            <p className="whitespace-pre-line text-sm text-slate-700">{member.dietPlan}</p>
          ) : (
            <p className="text-sm text-slate-500">Your trainer hasn&apos;t added a diet plan yet.</p>
          )}
        </Card>


        {training && <div className="md:col-span-2">
          <Card title="Training">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Log a workout</h3>
                <SessionForm action={logMyWorkout} groups={groups} today={today} />
              </div>
              <SessionList sessions={sessions} you={member.fullName} />
            </div>
          </Card>
        </div>}

        <Card title="My body">
          <dl>
            <Detail label="Height">{member.heightCm ? `${member.heightCm} cm` : null}</Detail>
            <Detail label="Weight">{member.weightKg ? `${member.weightKg} kg` : null}</Detail>
            <Detail label="BMI">{bmi ? `${bmi.value} (${bmi.category})` : null}</Detail>
          </dl>
          {member.bodyNotes && <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{member.bodyNotes}</p>}
        </Card>

        {training && <div className="md:col-span-2">
          <Card title="My weight">
            <div className="flex flex-col gap-4">
              {weights.length === 0 ? <p className="text-sm text-slate-500">Log your weight every week or two to see your progress here.</p> : <WeightChart points={weights} />}
              <WeightForm action={logMyWeight} today={today} lastKg={weights.at(-1)?.kg ?? null} />
            </div>
          </Card>
        </div>}

        <Card title="My trainer">
          {trainer ? (
            <dl>
              <Detail label="Name">{trainer.fullName}</Detail>
              <Detail label="Focus">{trainer.specialization}</Detail>
              <Detail label="Phone">{trainer.phone}</Detail>
            </dl>
          ) : (
            <p className="text-sm text-slate-500">No trainer assigned.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

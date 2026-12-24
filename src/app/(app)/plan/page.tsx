import type { Metadata } from "next";
import { Suspense } from "react";
import { PricingPlans } from "@/components/home/pricing-plans";
import { NoAccess, PageSkeleton } from "@/components/ui";
import { db } from "@/lib/db";
import { getGymContext } from "@/lib/gym";
import { getGymPlan, trialDaysLeft } from "@/lib/plan";
import { getTiers } from "@/lib/pricing";
import { rupees } from "@/components/ui";
import { getUpiSettings, upiLink, upiQrSvg } from "@/lib/upi";
import type { GymPlan } from "@/lib/plan";
import type { Tier } from "@/lib/features";
import { UpgradeForm, type PayOption } from "./upgrade-form";

export const metadata: Metadata = { title: "Your plan · Tallyo" };

export default function PlanPage() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Plan />
      </Suspense>
    </div>
  );
}

const DAY = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

async function Plan() {
  const { gym, role, user } = await getGymContext();
  if (role !== "OWNER") return <NoAccess what="the plan page" />;
  const [plan, tiers, members, branches] = await Promise.all([
    getGymPlan(gym.id),
    getTiers(),
    db.member.count({ where: { gymId: gym.id } }),
    db.gymUser.count({ where: { userId: user.id, role: "OWNER" } }),
  ]);
  const days = trialDaysLeft(plan);
  const base = tiers.find((t) => t.id === plan.baseTierId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Your plan</h1>
        <p className="mt-1 text-sm text-slate-500">
          What {gym.name} can use in Tallyo.
        </p>
      </div>

      <section
        aria-label="Current plan"
        className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3"
      >
        <div>
          <p className="text-xs text-slate-500">Plan</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {plan.tierName}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {plan.onTrial
              ? `Free trial: ${days} ${days === 1 ? "day" : "days"} left (until ${DAY.format(plan.trialEndsAt!)}). Then ${base?.name ?? "Free"}.`
              : plan.lapsed && plan.paidUntil
                ? `Your paid plan ended on ${DAY.format(plan.paidUntil)}. Pay again to get Pro back.`
                : plan.billingCycle
                  ? `Paid ${plan.billingCycle === "YEARLY" ? "yearly" : "monthly"}${plan.paidUntil ? `, until ${DAY.format(plan.paidUntil)}` : ""}`
                  : "No payment needed"}
          </p>
        </div>
        <Usage label="Members" used={members} limit={plan.maxMembers} />
        <Usage label="Gyms you own" used={branches} limit={plan.maxBranches} />
      </section>

      <section
        aria-labelledby="compare-title"
        className="rounded-2xl bg-[var(--bg)] px-4 pb-8 pt-6 text-[var(--ink)] sm:px-6"
      >
        <h2 id="compare-title" className="text-center text-lg font-semibold">
          Compare plans
        </h2>
        <PricingPlans
          tiers={tiers}
          signUp="#upgrade"
          currentTierId={plan.onTrial ? undefined : plan.tierId}
        />
      </section>

      <Upgrade gymId={gym.id} gymName={gym.name} plan={plan} tiers={tiers} />
    </div>
  );
}

function Usage({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number | null;
}) {
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-slate-900">
        {used}
        <span className="text-sm font-normal text-slate-500">
          {" "}
          {limit === null ? "· no limit" : `of ${limit}`}
        </span>
      </p>
      {limit !== null && (
        <div
          role="progressbar"
          aria-label={`${label} used`}
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={limit}
          className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className={`h-full rounded-full ${pct >= 90 ? "bg-red-500" : "bg-emerald-600"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}

async function Upgrade({
  gymId,
  gymName,
  plan,
  tiers,
}: {
  gymId: string;
  gymName: string;
  plan: GymPlan;
  tiers: Tier[];
}) {
  const pro = tiers.find((t) => t.id === "PRO");
  const [upi, latest] = await Promise.all([
    getUpiSettings(),
    db.upgradeRequest.findFirst({
      where: { gymId },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const onPro = plan.baseTierId === "PRO";
  const title = onPro ? "Renew Pro" : "Upgrade to Pro";

  let body: React.ReactNode;
  if (!pro)
    body = (
      <p className="mt-2 text-sm text-slate-600">
        The Pro plan is not available right now.
      </p>
    );
  else if (onPro && !plan.paidUntil)
    body = (
      <p className="mt-2 text-sm text-slate-600">
        Your gym is on Pro with no end date. Nothing to pay.
      </p>
    );
  else if (latest?.status === "PENDING")
    body = (
      <p
        role="status"
        className="mt-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
      >
        Your payment of {rupees(latest.amountPaise)} (transaction ID{" "}
        <span className="font-mono font-semibold">{latest.utr}</span>) is
        waiting for approval. We usually check within a few hours.
      </p>
    );
  else if (!upi)
    body = (
      <p className="mt-2 text-sm text-slate-600">
        Online payment is not switched on yet. Until it is, Tallyo moves your
        gym to Pro by hand once you have paid. Your trial and your data stay as
        they are in the meantime.
      </p>
    );
  else {
    const note = `Tallyo Pro ${gymName}`;
    const options: PayOption[] = await Promise.all(
      (
        [
          ["MONTHLY", "1 month", pro.monthlyPricePaise],
          ["YEARLY", "1 year", pro.yearlyPricePaise],
        ] as const
      )
        .filter(([, , p]) => p > 0)
        .map(async ([cycle, label, paise]) => {
          const link = upiLink(upi, paise, note);
          return {
            cycle,
            label,
            amount: rupees(paise),
            link,
            qrSvg: await upiQrSvg(link),
          };
        }),
    );
    body = (
      <div className="mt-4 flex flex-col gap-4">
        {latest?.status === "REJECTED" && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
          >
            Your last payment (transaction ID{" "}
            <span className="font-mono font-semibold">{latest.utr}</span>) was
            not approved: {latest.rejectReason}
          </p>
        )}
        <UpgradeForm options={options} vpa={upi.vpa} payee={upi.payee} />
      </div>
    );
  }

  return (
    <section
      id="upgrade"
      aria-labelledby="upgrade-title"
      className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-5"
    >
      <h2 id="upgrade-title" className="text-base font-semibold text-slate-900">
        {title}
      </h2>
      {body}
    </section>
  );
}

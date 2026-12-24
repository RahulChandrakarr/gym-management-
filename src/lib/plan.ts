import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { featureLabel, type FeatureKey } from "@/lib/features";
import { getDisabledFeatures, getTiers } from "@/lib/pricing";

/**
 * What a gym's Tallyo plan allows. While the trial runs the gym gets Pro (or the last tier);
 * a feature switched off platform-wide is off whatever the tier.
 */
export type GymPlan = {
  tierId: string;
  tierName: string;
  /** The tier the gym is on when no trial runs. */
  baseTierId: string;
  onTrial: boolean;
  trialEndsAt: Date | null;
  billingCycle: "MONTHLY" | "YEARLY" | null;
  /** End of the paid period; null when there is none or no end date. */
  paidUntil: Date | null;
  /** The paid period ended, so the gym is back on Free. */
  lapsed: boolean;
  features: FeatureKey[];
  disabled: FeatureKey[];
  maxMembers: number | null;
  maxBranches: number | null;
};

export const TRIAL_TIER = "PRO";

export const getGymPlan = cache(async (gymId: string): Promise<GymPlan> => {
  const [gym, tiers, disabled] = await Promise.all([
    db.gym.findUnique({
      where: { id: gymId },
      select: { tierId: true, trialEndsAt: true, billingCycle: true, paidUntil: true },
    }),
    getTiers(),
    getDisabledFeatures(),
  ]);
  // A paid period that has ended puts the gym back on Free until it pays again.
  const lapsed = !!gym?.paidUntil && gym.paidUntil.getTime() <= Date.now() && gym.tierId !== "FREE";
  const baseTierId = lapsed ? "FREE" : (gym?.tierId ?? "FREE");
  const onTrial =
    !!gym?.trialEndsAt &&
    gym.trialEndsAt.getTime() > Date.now() &&
    baseTierId !== TRIAL_TIER;
  const tier =
    tiers.find((t) => t.id === (onTrial ? TRIAL_TIER : baseTierId)) ??
    tiers.find((t) => t.id === "FREE") ??
    tiers[0];
  return {
    tierId: tier?.id ?? baseTierId,
    tierName: tier?.name ?? baseTierId,
    baseTierId,
    onTrial,
    trialEndsAt: gym?.trialEndsAt ?? null,
    billingCycle: lapsed ? null : (gym?.billingCycle ?? null),
    paidUntil: gym?.paidUntil ?? null,
    lapsed,
    features: (tier?.features ?? []).filter((f) => !disabled.includes(f)),
    disabled,
    maxMembers: tier?.maxMembers ?? null,
    maxBranches: tier?.maxBranches ?? null,
  };
});

export function hasFeature(plan: GymPlan, key: FeatureKey): boolean {
  return plan.features.includes(key);
}

/** Why a feature is unavailable: switched off for everyone, or not in the gym's tier. null when available. */
export function featureBlock(
  plan: GymPlan,
  key: FeatureKey,
): "platform" | "tier" | null {
  if (plan.disabled.includes(key)) return "platform";
  return plan.features.includes(key) ? null : "tier";
}

/** For server actions: an error message when the gym cannot use the feature, otherwise null. */
export async function featureError(
  gymId: string,
  key: FeatureKey,
): Promise<string | null> {
  const block = featureBlock(await getGymPlan(gymId), key);
  if (block === "platform")
    return `${featureLabel(key)} is turned off for now.`;
  if (block === "tier")
    return `${featureLabel(key)} is not in your plan. Upgrade to use it.`;
  return null;
}

/** For adding members: an error when the gym would go over its member limit. */
export async function memberLimitError(
  gymId: string,
  adding = 1,
): Promise<string | null> {
  const plan = await getGymPlan(gymId);
  if (plan.maxMembers === null) return null;
  const count = await db.member.count({ where: { gymId } });
  if (count + adding <= plan.maxMembers) return null;
  const left = Math.max(0, plan.maxMembers - count);
  return left === 0
    ? `Your plan allows up to ${plan.maxMembers} members. Upgrade to add more.`
    : `Your plan allows up to ${plan.maxMembers} members, so you can add ${left} more. Upgrade to add more.`;
}

/**
 * For creating another gym: the owner needs a gym whose plan allows more branches than they own.
 * Their first gym is always allowed.
 */
export async function branchLimitError(userId: string): Promise<string | null> {
  const owned = await db.gymUser.findMany({
    where: { userId, role: "OWNER" },
    select: { gymId: true },
  });
  if (owned.length === 0) return null;
  const plans = await Promise.all(owned.map((o) => getGymPlan(o.gymId)));
  const allowed = plans.some(
    (p) => p.maxBranches === null || p.maxBranches > owned.length,
  );
  if (allowed) return null;
  const most = Math.max(...plans.map((p) => p.maxBranches ?? 0));
  return `Your plan allows ${most === 1 ? "1 branch" : `${most} branches`}. Upgrade to add another gym.`;
}

export function trialDaysLeft(plan: GymPlan): number {
  if (!plan.onTrial || !plan.trialEndsAt) return 0;
  return Math.max(
    1,
    Math.ceil((plan.trialEndsAt.getTime() - Date.now()) / 86_400_000),
  );
}

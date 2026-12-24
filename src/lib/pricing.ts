import "server-only";
import { cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { isFeatureKey, type FeatureKey, type Tier } from "@/lib/features";

/** Cache tag for tiers and platform feature switches; admin edits call updateTag(PRICING_TAG). */
export const PRICING_TAG = "pricing";

/** Every pricing tier, cheapest first. Cached until an admin changes pricing. */
export async function getTiers(): Promise<Tier[]> {
  "use cache";
  cacheTag(PRICING_TAG);
  const rows = await db.pricingTier.findMany({
    orderBy: [{ sortOrder: "asc" }, { monthlyPricePaise: "asc" }],
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    tagline: r.tagline,
    monthlyPricePaise: r.monthlyPricePaise,
    yearlyPricePaise: r.yearlyPricePaise,
    maxMembers: r.maxMembers,
    maxBranches: r.maxBranches,
    features: r.features.filter(isFeatureKey),
  }));
}

/** Feature keys switched off platform-wide. Cached until an admin changes them. */
export async function getDisabledFeatures(): Promise<FeatureKey[]> {
  "use cache";
  cacheTag(PRICING_TAG);
  const rows = await db.platformFeature.findMany({
    where: { enabled: false },
    select: { key: true },
  });
  return rows.map((r) => r.key).filter(isFeatureKey);
}

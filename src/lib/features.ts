/**
 * Features a pricing tier can include, and that a platform admin can switch off for everyone.
 * Members, plans, payments, receipts and attendance are the core and are always on.
 * Safe to import from client components (no server code).
 */
export const FEATURES = [
  {
    key: "followups",
    label: "WhatsApp follow-ups",
    text: "Lists of who is expiring, expired, owing or not visiting, with a ready reminder.",
  },
  {
    key: "memberApp",
    label: "Member app",
    text: "Members see their plan, visits, payments and workouts on their phone.",
  },
  {
    key: "training",
    label: "Training and weight",
    text: "Training sessions, diet plans and weight history per member.",
  },
  {
    key: "team",
    label: "Staff and trainer accounts",
    text: "Invite front desk staff and trainers with their own sign-in and limited access.",
  },
  {
    key: "reports",
    label: "Reports and Excel export",
    text: "12 months of income, expenses, joins and losses, busy hours, and an Excel download.",
  },
  {
    key: "leads",
    label: "Leads",
    text: "Track enquiries from walk-in to joined, with a call list for today.",
  },
  {
    key: "expenses",
    label: "Expenses and profit",
    text: "Rent, salaries and bills against what you collected.",
  },
  {
    key: "import",
    label: "Member import",
    text: "Bring your member list in from Excel or CSV.",
  },
  {
    key: "freeze",
    label: "Freeze plans",
    text: "Pause a member's plan and move the end date out by the days paused.",
  },
] as const;

export type FeatureKey = (typeof FEATURES)[number]["key"];

export const FEATURE_KEYS = FEATURES.map((f) => f.key) as FeatureKey[];

export const CORE_FEATURES = [
  "Members and plans",
  "Payments and receipts",
  "Attendance seat grid",
] as const;

export function isFeatureKey(v: string): v is FeatureKey {
  return (FEATURE_KEYS as string[]).includes(v);
}

export function featureLabel(key: FeatureKey): string {
  return FEATURES.find((f) => f.key === key)?.label ?? key;
}

/** New gyms (and gyms that existed when tiers were added) get Pro for this many days. */
export const TRIAL_DAYS = 14;

export type Tier = {
  id: string;
  name: string;
  tagline: string;
  monthlyPricePaise: number;
  yearlyPricePaise: number;
  maxMembers: number | null;
  maxBranches: number | null;
  features: FeatureKey[];
};

/** Rupees per month when paying yearly, rounded down to the rupee. */
export function yearlyPerMonthPaise(t: Pick<Tier, "yearlyPricePaise">): number {
  return Math.floor(t.yearlyPricePaise / 12 / 100) * 100;
}

/** What a year costs paying monthly, minus the yearly price. 0 when yearly is not cheaper. */
export function yearlySavingPaise(
  t: Pick<Tier, "monthlyPricePaise" | "yearlyPricePaise">,
): number {
  return Math.max(0, t.monthlyPricePaise * 12 - t.yearlyPricePaise);
}

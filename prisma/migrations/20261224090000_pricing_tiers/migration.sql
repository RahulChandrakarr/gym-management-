-- CreateEnum
CREATE TYPE "BillingCycle" AS ENUM ('MONTHLY', 'YEARLY');

-- AlterTable
ALTER TABLE "Gym" ADD COLUMN     "billingCycle" "BillingCycle",
ADD COLUMN     "tierId" TEXT NOT NULL DEFAULT 'FREE',
ADD COLUMN     "trialEndsAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "PricingTier" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagline" TEXT NOT NULL DEFAULT '',
    "monthlyPricePaise" INTEGER NOT NULL DEFAULT 0,
    "yearlyPricePaise" INTEGER NOT NULL DEFAULT 0,
    "maxMembers" INTEGER,
    "maxBranches" INTEGER,
    "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PricingTier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlatformFeature" (
    "key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformFeature_pkey" PRIMARY KEY ("key")
);


-- Default tiers: Free (50 members, 1 branch, core features) and Pro (₹150 a month, or ₹1,200 a year).
INSERT INTO "PricingTier" ("id", "name", "tagline", "monthlyPricePaise", "yearlyPricePaise", "maxMembers", "maxBranches", "features", "sortOrder", "updatedAt") VALUES
  ('FREE', 'Free', 'For a small gym getting off the register', 0, 0, 50, 1, ARRAY['followups', 'memberApp', 'training'], 0, CURRENT_TIMESTAMP),
  ('PRO', 'Pro', 'For a busy gym with a team', 15000, 120000, NULL, NULL, ARRAY['followups', 'memberApp', 'training', 'team', 'reports', 'leads', 'expenses', 'import', 'freeze'], 1, CURRENT_TIMESTAMP);

INSERT INTO "PlatformFeature" ("key", "enabled", "updatedAt")
SELECT k, true, CURRENT_TIMESTAMP FROM unnest(ARRAY['followups', 'memberApp', 'training', 'team', 'reports', 'leads', 'expenses', 'import', 'freeze']) AS k;

-- Gyms that already exist get the same 14-day Pro trial as new gyms.
UPDATE "Gym" SET "trialEndsAt" = CURRENT_TIMESTAMP + INTERVAL '14 days';

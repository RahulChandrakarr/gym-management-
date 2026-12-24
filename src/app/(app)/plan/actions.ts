"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getGymContext } from "@/lib/gym";
import { getTiers } from "@/lib/pricing";
import { getUpiSettings, UTR } from "@/lib/upi";

export type UpgradeState = { error?: string; message?: string; utr?: string } | null;

/** The owner paid by UPI and enters the transaction reference; an admin then checks and approves it. */
export async function requestUpgrade(_: UpgradeState, formData: FormData): Promise<UpgradeState> {
  const { gym, role, user } = await getGymContext();
  if (role !== "OWNER") return { error: "Only the gym's owner can upgrade the plan." };
  const utr = String(formData.get("utr") ?? "").replace(/\s/g, "").toUpperCase();
  const cycle = String(formData.get("billingCycle") ?? "");
  if (cycle !== "MONTHLY" && cycle !== "YEARLY") return { error: "Choose monthly or yearly.", utr };
  if (!UTR.test(utr)) return { error: "Enter the UPI transaction ID (UTR) from your payment app. It is usually 12 digits.", utr };

  const upi = await getUpiSettings();
  if (!upi) return { error: "UPI payment is not switched on yet." };
  const pro = (await getTiers()).find((t) => t.id === "PRO");
  if (!pro) return { error: "The Pro plan is not available right now." };
  const pending = await db.upgradeRequest.count({ where: { gymId: gym.id, status: "PENDING" } });
  if (pending) return { error: "You already have a payment waiting for approval.", utr };

  try {
    await db.upgradeRequest.create({
      data: {
        gymId: gym.id,
        tierId: pro.id,
        billingCycle: cycle,
        amountPaise: cycle === "YEARLY" ? pro.yearlyPricePaise : pro.monthlyPricePaise,
        utr,
        paidTo: upi.vpa,
        requestedById: user.id,
        requestedByName: user.name || user.email,
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: "This transaction ID has already been used.", utr };
    throw e;
  }
  revalidatePath("/plan");
  revalidatePath("/admin", "layout");
  return { message: "Thanks. We will check the payment and move your gym to Pro, usually within a few hours." };
}

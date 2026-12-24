import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageSkeleton, rupees } from "@/components/ui";
import { formatDate, todayISO } from "@/lib/dates";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { getMember } from "@/lib/members";
import { paiseToInput } from "@/lib/money";
import { memberBalance, PAYMENT_MODES } from "@/lib/payments";
import { recordPayment } from "../../payment-actions";
import { PaymentForm } from "./payment-form";

export const metadata: Metadata = { title: "Record payment · Tallyo" };

export default function RecordPaymentPage({ params }: PageProps<"/members/[id]/payment">) {
  return (
    <div className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <RecordPayment params={params} />
      </Suspense>
    </div>
  );
}

async function RecordPayment({ params }: { params: PageProps<"/members/[id]/payment">["params"] }) {
  const { id } = await params;
  const { gym, role } = await getGymContext();
  const member = await getMember(gym.id, id);
  if (!member) notFound();
  if (!canManageMembers(role)) return <p className="text-slate-600">You don&apos;t have permission to record payments.</p>;
  const balance = await memberBalance(gym.id, member.id);

  return (
    <>
      <Link href={`/members/${member.id}`} className="text-sm text-slate-500 hover:text-slate-900">
        ← {member.fullName}
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Record payment</h1>
      <p className="mb-4 text-sm text-slate-500">
        {balance.duePaise > 0 ? `${member.fullName} owes ${rupees(balance.duePaise)}.` : `${member.fullName} has no dues.`}
      </p>
      <PaymentForm
        action={recordPayment.bind(null, member.id)}
        initial={{
          amount: balance.duePaise > 0 ? paiseToInput(balance.duePaise) : "",
          mode: "CASH",
          paidOn: todayISO(),
          membershipId: member.memberships[0]?.id ?? "",
          note: "",
        }}
        modes={PAYMENT_MODES}
        memberships={member.memberships.map((m) => ({ id: m.id, label: `${m.planName} · ${formatDate(m.startDate)} – ${formatDate(m.endDate)}` }))}
        cancelHref={`/members/${member.id}`}
      />
    </>
  );
}

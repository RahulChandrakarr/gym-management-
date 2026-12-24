import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NoAccess, PageSkeleton, rupees } from "@/components/ui";
import { formatDate, toISODate } from "@/lib/dates";
import { canDeleteMembers, canSeeMoney, getGymContext } from "@/lib/gym";
import { whatsappLink } from "@/lib/members";
import { getPayment, memberBalance, modeLabel, paymentDay } from "@/lib/payments";
import { reversePayment } from "../../members/payment-actions";
import { PrintButton } from "./print-button";
import { ReverseForm } from "./reverse-form";

export const metadata: Metadata = { title: "Receipt · Tallyo" };

export default function ReceiptPage({ params }: PageProps<"/receipts/[id]">) {
  return (
    <div className="mx-auto w-full max-w-xl p-4 sm:p-6 print:max-w-none print:p-0">
      <Suspense fallback={<PageSkeleton />}>
        <Receipt params={params} />
      </Suspense>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}

async function Receipt({ params }: { params: PageProps<"/receipts/[id]">["params"] }) {
  const { id } = await params;
  const { gym, role } = await getGymContext();
  if (!canSeeMoney(role)) return <NoAccess what="receipts" />;
  const p = await getPayment(gym.id, id);
  if (!p) notFound();
  const balance = await memberBalance(gym.id, p.member.id);
  const day = paymentDay(p.paidAt);
  const period = p.membership
    ? `${formatDate(toISODate(p.membership.startDate))} – ${formatDate(toISODate(p.membership.endDate))}`
    : null;
  const shareText = [
    `Receipt #${p.receiptNo} from ${p.gym.name}`,
    `${rupees(p.amountPaise)} received from ${p.member.fullName} by ${modeLabel(p.mode)} on ${formatDate(day)}`,
    p.membership && `For ${p.membership.planName} (${period})`,
    balance.duePaise > 0 ? `Balance due: ${rupees(balance.duePaise)}` : "Paid in full. Thank you!",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link href={`/members/${p.member.id}`} className="text-sm text-slate-500 hover:text-slate-900">
          ← {p.member.fullName}
        </Link>
        <div className="flex gap-2">
          {p.member.phone && !p.reversedAt && (
            <a href={whatsappLink(p.member.phone, shareText)} target="_blank" rel="noreferrer" className="rounded-lg border border-green-600 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50">
              Send on WhatsApp
            </a>
          )}
          <PrintButton />
        </div>
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-6 print:border-0">
        <header className="border-b border-dashed border-slate-300 pb-4 text-center">
          <p className="text-lg font-semibold text-slate-900">{p.gym.name}</p>
          {p.gym.address && <p className="text-sm text-slate-500">{p.gym.address}</p>}
          {p.gym.phone && <p className="text-sm text-slate-500">{p.gym.phone}</p>}
        </header>
        <div className="flex items-center justify-between py-4">
          <h1 className="text-xl font-semibold text-slate-900">Receipt #{p.receiptNo}</h1>
          {p.reversedAt ? (
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-600/20">Reversed</span>
          ) : (
            <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-600/20">Paid</span>
          )}
        </div>
        <p className={`text-center text-4xl font-bold tabular-nums ${p.reversedAt ? "text-slate-400 line-through" : "text-slate-900"}`}>
          {rupees(p.amountPaise)}
        </p>
        <dl className="mt-4 divide-y divide-slate-100">
          <Row label="Received from">{p.member.fullName}</Row>
          <Row label="Date">{formatDate(day)}</Row>
          <Row label="Paid by">{modeLabel(p.mode)}</Row>
          {p.membership && <Row label="For">{`${p.membership.planName} · ${period}`}</Row>}
          {p.note && <Row label="Note">{p.note}</Row>}
          <Row label="Received by">{p.createdByName}</Row>
          <Row label="Balance due">{balance.duePaise > 0 ? rupees(balance.duePaise) : "Nil"}</Row>
          {p.reversedAt && <Row label="Reversed">{`${formatDate(paymentDay(p.reversedAt))} · ${p.reversalReason ?? ""}`}</Row>}
        </dl>
      </article>

      {canDeleteMembers(role) && !p.reversedAt && (
        <div className="flex justify-end print:hidden">
          <ReverseForm action={reversePayment.bind(null, p.id)} />
        </div>
      )}
    </div>
  );
}

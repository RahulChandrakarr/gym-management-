import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton, rupees as formatRupees } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { getUpiSettings } from "@/lib/upi";
import { DecideForms, UpiForm } from "./forms";

export const metadata: Metadata = { title: "Payments · Admin · Tallyo" };

const WHEN = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Payments />
    </Suspense>
  );
}

async function Payments() {
  await requireAdmin();
  const [upi, pending, decided] = await Promise.all([
    getUpiSettings(),
    db.upgradeRequest.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, include: { gym: { select: { id: true, name: true } } } }),
    db.upgradeRequest.findMany({ where: { status: { not: "PENDING" } }, orderBy: { decidedAt: "desc" }, take: 30, include: { gym: { select: { id: true, name: true } } } }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Payments</h1>
        <p className="text-sm text-slate-500">Gym owners pay for Pro by UPI to the ID below, then enter the transaction ID. Check it in your UPI app and approve it.</p>
      </div>

      <section aria-labelledby="upi-title" className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 id="upi-title" className="text-base font-semibold text-slate-900">
          UPI details
        </h2>
        <p className="mt-1 text-sm text-slate-500">{upi ? `Owners pay to ${upi.vpa} (${upi.payee}).` : "Not set yet: owners cannot pay until you add a UPI ID."}</p>
        <div className="mt-4">
          <UpiForm vpa={upi?.vpa ?? ""} payee={upi?.payee ?? ""} />
        </div>
      </section>

      <section aria-labelledby="pending-title" className="rounded-xl border border-slate-200 bg-white">
        <h2 id="pending-title" className="border-b border-slate-100 px-5 py-3 text-base font-semibold text-slate-900">
          Waiting for approval ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">Nothing waiting. New payments show up here.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {pending.map((r) => (
              <li key={r.id} aria-label={`Payment from ${r.gym.name}`} className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_auto] lg:items-start">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-slate-500">Gym</dt>
                    <dd className="font-semibold text-slate-900">
                      <Link href={`/admin/gyms/${r.gym.id}`} className="underline-offset-2 hover:underline">
                        {r.gym.name}
                      </Link>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Amount</dt>
                    <dd className="font-semibold text-slate-900">
                      {formatRupees(r.amountPaise)} · {r.billingCycle === "YEARLY" ? "1 year" : "1 month"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Transaction ID (UTR)</dt>
                    <dd className="break-all font-mono font-semibold text-slate-900">{r.utr}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Sent</dt>
                    <dd className="text-slate-700">
                      {WHEN.format(r.createdAt)} by {r.requestedByName}
                    </dd>
                  </div>
                  <div className="col-span-2 sm:col-span-4">
                    <dt className="sr-only">Paid to</dt>
                    <dd className="text-xs text-slate-500">Paid to {r.paidTo}</dd>
                  </div>
                </dl>
                <DecideForms id={r.id} gym={r.gym.name} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-title" className="rounded-xl border border-slate-200 bg-white">
        <h2 id="history-title" className="border-b border-slate-100 px-5 py-3 text-base font-semibold text-slate-900">
          Recent decisions
        </h2>
        {decided.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">No decisions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th scope="col" className="px-5 py-2 font-medium">Gym</th>
                  <th scope="col" className="px-5 py-2 font-medium">Amount</th>
                  <th scope="col" className="px-5 py-2 font-medium">UTR</th>
                  <th scope="col" className="px-5 py-2 font-medium">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {decided.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-2.5 font-medium text-slate-900">{r.gym.name}</td>
                    <td className="px-5 py-2.5 text-slate-700">
                      {formatRupees(r.amountPaise)} · {r.billingCycle === "YEARLY" ? "yearly" : "monthly"}
                    </td>
                    <td className="px-5 py-2.5 font-mono text-slate-700">{r.utr}</td>
                    <td className="px-5 py-2.5">
                      <span className={r.status === "APPROVED" ? "font-semibold text-emerald-700" : "font-semibold text-red-600"}>{r.status === "APPROVED" ? "Approved" : "Rejected"}</span>
                      <span className="text-slate-500">
                        {" "}
                        {r.decidedAt ? WHEN.format(r.decidedAt) : ""}
                        {r.rejectReason ? `: ${r.rejectReason}` : ""}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

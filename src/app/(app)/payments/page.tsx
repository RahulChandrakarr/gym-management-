import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar, NoAccess, PageSkeleton, rupees } from "@/components/ui";
import { formatDate, todayISO } from "@/lib/dates";
import { canSeeMoney, getGymContext } from "@/lib/gym";
import { whatsappLink } from "@/lib/members";
import { listPaymentsForMonth, membersWithDues, modeLabel, PAYMENT_MODES, paymentDay } from "@/lib/payments";

export const metadata: Metadata = { title: "Payments · Tallyo" };

export default function PaymentsPage({ searchParams }: PageProps<"/payments">) {
  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Payments searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function shiftMonth(month: string, by: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

async function Payments({ searchParams }: { searchParams: PageProps<"/payments">["searchParams"] }) {
  const raw = (await searchParams).month;
  const { gym, role } = await getGymContext();
  if (!canSeeMoney(role)) return <NoAccess what="payments" />;
  const thisMonth = todayISO().slice(0, 7);
  const requested = Array.isArray(raw) ? raw[0] : raw;
  const month = requested && /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) && requested <= thisMonth ? requested : thisMonth;
  const [{ payments, byMode, total }, dues] = await Promise.all([listPaymentsForMonth(gym.id, month), membersWithDues(gym.id)]);
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));
  const totalDues = dues.reduce((s, d) => s + d.duePaise, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Payments</h1>
          <p className="text-sm text-slate-500">Money received and money owed.</p>
        </div>
        <nav aria-label="Month" className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 text-sm">
          <Link href={`/payments?month=${shiftMonth(month, -1)}`} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100" aria-label="Previous month">
            ←
          </Link>
          <span className="min-w-32 text-center font-medium text-slate-900">{monthLabel}</span>
          {month < thisMonth ? (
            <Link href={`/payments?month=${shiftMonth(month, 1)}`} className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100" aria-label="Next month">
              →
            </Link>
          ) : (
            <span className="px-2 py-1 text-slate-300" aria-hidden>
              →
            </span>
          )}
        </nav>
      </div>

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Collected in {monthLabel}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-emerald-700">{rupees(total)}</p>
        </div>
        {PAYMENT_MODES.map((m) => (
          <div key={m.value} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-500">{m.label}</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">{rupees(byMode[m.value])}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-3">
          <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">Received ({payments.length})</h2>
          {payments.length === 0 ? (
            <p className="px-4 py-6 text-sm text-slate-500">No payments in {monthLabel}.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {payments.map((p) => (
                <li key={p.id}>
                  <Link href={`/receipts/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50">
                    <span className="w-12 text-xs tabular-nums text-slate-400">#{p.receiptNo}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-slate-900">{p.member.fullName}</span>
                      <span className="block text-xs text-slate-500">
                        {formatDate(paymentDay(p.paidAt))} · {modeLabel(p.mode)}
                      </span>
                    </span>
                    <span className={`font-semibold tabular-nums ${p.reversedAt ? "text-slate-400 line-through" : "text-slate-900"}`}>{rupees(p.amountPaise)}</span>
                    {p.reversedAt && <span className="text-xs font-medium text-red-600">Reversed</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white lg:col-span-2">
          <h2 className="flex justify-between border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">
            <span>Dues pending ({dues.length})</span>
            <span className="tabular-nums text-red-600">{rupees(totalDues)}</span>
          </h2>
          {dues.length === 0 ? (
            <p className="px-4 py-6 text-sm text-slate-500">Nobody owes anything.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {dues.map((d) => (
                <li key={d.memberId} className="flex items-center gap-3 px-4 py-3">
                  <Avatar name={d.member.fullName} />
                  <Link href={`/members/${d.memberId}`} className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-slate-900">{d.member.fullName}</span>
                    <span className="block text-xs tabular-nums text-red-600">{rupees(d.duePaise)} due</span>
                  </Link>
                  <Link href={`/members/${d.memberId}/payment`} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                    Collect
                  </Link>
                  {d.member.phone && (
                    <a
                      href={whatsappLink(d.member.phone, `Hi ${d.member.fullName}, a payment of ${rupees(d.duePaise)} is pending at ${gym.name}. Please clear it at your next visit.`)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Remind ${d.member.fullName} on WhatsApp`}
                      className="rounded-lg border border-green-600 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-50"
                    >
                      Remind
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

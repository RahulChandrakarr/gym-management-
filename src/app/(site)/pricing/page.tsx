import type { Metadata } from "next";
import { Suspense } from "react";
import { Check, CreditCard, Database, ShieldCheck, Undo2 } from "lucide-react";
import { PricingPlans } from "@/components/home/pricing-plans";
import { Container, Em, Faq, FinalCta, PageHero, SectionHead } from "@/components/site/blocks";
import { SavingsCalculator } from "@/components/site/interactive";
import { SIGN_UP } from "@/components/site/site-data";
import { CORE_FEATURES, FEATURES, TRIAL_DAYS } from "@/lib/features";
import { getTiers } from "@/lib/pricing";

export const metadata: Metadata = { title: "Pricing · Tallyo", description: "Free for small gyms. Pro is ₹150 a month, or ₹100 a month paid yearly." };

const TRUST: [React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>, string][] = [
  [CreditCard, "No card to start"],
  [Undo2, "Cancel any time"],
  [Database, "Your data stays yours"],
  [ShieldCheck, `${TRIAL_DAYS} days of Pro free`],
];

const FAQ = [
  { q: "What happens after the free trial?", a: "Your gym moves to the Free plan and nothing is deleted. Pro features are locked until you upgrade." },
  { q: "What if I go over 50 members on Free?", a: "Your existing members stay. You can't add more until you upgrade or some plans end." },
  { q: "How do I pay for Pro?", a: "Online payment is coming soon. Until then, contact us and we will switch your gym to Pro." },
  { q: "Is the price per branch?", a: "Pro covers all your branches with no limit on members or staff." },
  { q: "Can I get a bill for my business?", a: "Yes. Ask us and we will send a bill in your gym's name." },
  { q: "Do prices include GST?", a: "Prices shown are what you pay. If GST applies, your bill will show it." },
];

const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN");

async function Plans() {
  const tiers = await getTiers();
  const pro = tiers.find((t) => t.id === "PRO");
  const rows: { label: string; values: (string | boolean)[] }[] = [
    { label: "Price a month", values: tiers.map((t) => (t.monthlyPricePaise ? rupees(t.monthlyPricePaise) : "Free")) },
    { label: "Price a year", values: tiers.map((t) => (t.yearlyPricePaise ? rupees(t.yearlyPricePaise) : "Free")) },
    { label: "Members", values: tiers.map((t) => (t.maxMembers ? `Up to ${t.maxMembers}` : "Unlimited")) },
    { label: "Branches", values: tiers.map((t) => (t.maxBranches ? `${t.maxBranches}` : "Unlimited")) },
    ...CORE_FEATURES.map((c) => ({ label: c, values: tiers.map(() => true) })),
    ...FEATURES.map((f) => ({ label: f.label, values: tiers.map((t) => t.features.includes(f.key)) })),
  ];
  return (
    <>
      <PricingPlans tiers={tiers} signUp={SIGN_UP} />

      <section aria-labelledby="compare-title" className="pt-20">
        <SectionHead center eyebrow="Compare" id="compare-title" title={<>Every feature, <Em>side by side.</Em></>} />
        <div className="mt-10 overflow-x-auto rounded-3xl border border-[var(--line)] bg-[var(--surface)]" tabIndex={0} role="region" aria-label="Plan comparison">
          <table className="w-full min-w-[320px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)]">
                <th scope="col" className="px-5 py-4 font-medium text-[var(--muted)]">
                  Feature
                </th>
                {tiers.map((t) => (
                  <th key={t.id} scope="col" className="px-5 py-4 text-center text-base font-semibold text-[var(--ink)]">
                    {t.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-[var(--line)] last:border-0">
                  <th scope="row" className="px-3 py-3 font-medium text-[var(--ink-2)] sm:px-5">
                    {r.label}
                  </th>
                  {r.values.map((v, i) => (
                    <td key={tiers[i].id} className="px-3 py-3 text-center tabular-nums sm:px-5 text-[var(--ink)]">
                      {v === true ? (
                        <>
                          <Check aria-hidden className="mx-auto h-5 w-5 text-[var(--good)]" />
                          <span className="sr-only">Included</span>
                        </>
                      ) : v === false ? (
                        <>
                          <span aria-hidden className="text-[var(--muted)]">
                            –
                          </span>
                          <span className="sr-only">Not included</span>
                        </>
                      ) : (
                        v
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="savings-title" className="pt-20">
        <SectionHead center eyebrow="Is it worth it?" id="savings-title" title={<>One saved renewal <Em>pays for a month.</Em></>} text="Move the sliders to your gym's numbers." />
        <SavingsCalculator proMonthlyPaise={pro?.monthlyPricePaise ?? 15000} />
      </section>
    </>
  );
}

export default function PricingPage() {
  return (
    <>
      <PageHero eyebrow="Pricing" title={<>Simple pricing, <Em>in rupees.</Em></>} text="Free for small gyms, forever. Pro when you need your team, reports and more." />
      <section aria-label="Plans" className="py-16">
        <Container>
          <ul className="mb-10 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-[var(--ink-2)]">
            {TRUST.map(([I, t]) => (
              <li key={t} className="flex items-center gap-2">
                <I aria-hidden className="h-4.5 w-4.5 text-[var(--accent-ink)]" />
                {t}
              </li>
            ))}
          </ul>
          <Suspense fallback={<p className="text-center text-[var(--muted)]">Loading plans…</p>}>
            <Plans />
          </Suspense>
        </Container>
      </section>
      <Faq items={FAQ} title="Questions about pricing." />
      <FinalCta />
    </>
  );
}

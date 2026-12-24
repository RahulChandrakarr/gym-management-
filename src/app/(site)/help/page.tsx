import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Container, PageHero } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Help centre · Tallyo" };

const GROUPS: { id: string; title: string; items: { q: string; a: string }[] }[] = [
  {
    id: "start",
    title: "Getting started",
    items: [
      { q: "How do I create my gym?", a: "Sign up, enter your gym's name and address, and you are in. Then add your plans under Plans." },
      { q: "How do I add my existing members?", a: "Open Members, then Import. Download the template or upload your own Excel or CSV file. Tallyo shows which rows need fixing before saving." },
      { q: "Can I add a second branch?", a: "Yes. Choose Add gym from the sidebar. Switch between branches from the top bar." },
    ],
  },
  {
    id: "members",
    title: "Members and attendance",
    items: [
      { q: "How do I mark attendance?", a: "Open Attendance and tap a member's seat. Tap again to undo." },
      { q: "How do I freeze a plan?", a: "Open the member, choose Freeze, and pick the dates. The end date moves out by the days paused." },
      { q: "How does a member sign in?", a: "Add their email to their profile. They sign in with that email and see their own page." },
    ],
  },
  {
    id: "money",
    title: "Payments and receipts",
    items: [
      { q: "How do I record a part payment?", a: "Enter the amount paid. Tallyo keeps track of what is still due." },
      { q: "I entered a wrong amount. Can I delete it?", a: "Payments are never deleted. The owner can reverse it with a reason, then enter the right amount." },
      { q: "How do I send a receipt?", a: "Open the payment and choose Print or WhatsApp." },
    ],
  },
  {
    id: "team",
    title: "Team and plans",
    items: [
      { q: "How do I invite my front desk?", a: "Open Team, enter their email and choose a role. They see the invitation when they sign in. Team accounts are on Pro." },
      { q: "What can trainers see?", a: "Members, attendance and training. Never money, prices or reports." },
      { q: "How do I upgrade to Pro?", a: "Open Plan in the sidebar. Online payment is coming soon; until then, contact us and we will switch your gym." },
    ],
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHero eyebrow="Help centre" title="How can we help?" text="Short answers to common questions. Can't find yours? Message us on WhatsApp." />
      <Container className="grid gap-10 py-16 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Help topics" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col">
            {GROUPS.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`} className="block rounded-xl border border-transparent px-3 py-2 text-sm font-medium text-[var(--ink-2)] hover:border-[var(--line-2)] hover:bg-[var(--surface)]">
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-12">
          {GROUPS.map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-24">
              <h2 id={`${g.id}-title`} className="text-2xl font-semibold tracking-tight">
                {g.title}
              </h2>
              <div className="mt-4 border-t border-[var(--line-2)]">
                {g.items.map((f) => (
                  <details key={f.q} className="faq group border-b border-[var(--line-2)]">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold transition-colors hover:text-[var(--accent-ink)] [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span aria-hidden className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line-2)] transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:border-[#f26b1d] group-open:bg-[#f26b1d] group-open:text-[#121418]">
                        <Plus className="h-4 w-4" />
                      </span>
                    </summary>
                    <p className="pb-5 pr-14 leading-relaxed text-[var(--muted)]">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <p className="text-[var(--muted)]">
            Still stuck?{" "}
            <Link href="/contact" className="font-semibold text-[var(--accent-ink)] underline">
              Contact us
            </Link>
            .
          </p>
        </div>
      </Container>
    </>
  );
}

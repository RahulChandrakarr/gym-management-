import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { Container, PageHero } from "@/components/site/blocks";

export const metadata: Metadata = { title: "What's new · Tallyo" };

const ENTRIES: { date: string; title: string; items: string[] }[] = [
  { date: "24 December 2026", title: "Day and night mode, a new website", items: ["Switch between day and night mode anywhere; Tallyo follows your phone until you choose", "A new website with features, solutions, pricing and help pages", "Free and Pro plans, with 14 days of Pro for every new gym"] },
  { date: "24 December 2026", title: "Plans and limits", items: ["The Plan page shows your plan, trial days and usage", "Admins can manage gyms, owners and plans"] },
  { date: "23 December 2026", title: "Leads, expenses and reports", items: ["Track enquiries from walk-in to joined", "Expenses and profit by month", "Reports with an Excel download"] },
  { date: "23 December 2026", title: "Team, training and the member app", items: ["Invite front desk staff and trainers", "Training log, diet plans and weight charts", "Members see their own page on their phone"] },
];

export default function ChangelogPage() {
  return (
    <>
      <PageHero eyebrow="What's new" title="Every change, newest first." text="We ship small improvements often. Here is what changed." />
      <Container className="py-16">
        <ol className="flex flex-col">
          {ENTRIES.map((e, i) => (
            <li key={e.title} className="grid gap-4 border-t border-[var(--line)] py-10 first:border-t-0 first:pt-0 lg:grid-cols-[minmax(220px,300px)_1fr] lg:gap-16">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <p className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-sm font-medium text-[var(--ink-2)]">
                  <span aria-hidden className={`h-2 w-2 rounded-full ${i === 0 ? "bg-[#f26b1d]" : "bg-[var(--line-2)]"}`} />
                  {e.date}
                </p>
                {i === 0 && <p className="mt-3 text-sm font-semibold text-[var(--accent-ink)]">Latest</p>}
              </div>
              <article className="rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-7 sm:p-9">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{e.title}</h2>
                <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {e.items.map((it) => (
                    <li key={it} className="flex items-start gap-3 rounded-2xl bg-[var(--sidebar)] p-4 text-[var(--ink-2)]">
                      <CircleCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[var(--good)]" />
                      {it}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}

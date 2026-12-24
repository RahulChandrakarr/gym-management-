import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { Container, Em, Faq, FinalCta, PageHero, Photo, PrimaryLink, SectionHead } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import type { PhotoKey } from "@/components/site/site-data";

export const metadata: Metadata = { title: "Solutions · Tallyo", description: "Tallyo for strength gyms, boxing and MMA clubs, personal trainers, yoga studios, gyms with branches and new gyms." };

const SOLUTIONS: { id: string; title: string; text: string; photo: PhotoKey; tags: string[]; points: string[] }[] = [
  { id: "strength", title: "Strength gyms", text: "A busy floor, hundreds of monthly members and a front desk that never stops.", photo: "pressIndia", tags: ["Monthly plans", "Busy evenings", "Front desk"], points: ["Seat-grid attendance for rush hour", "Dues and expiry lists every morning", "Receipts in one tap"] },
  { id: "boxing", title: "Boxing and MMA clubs", text: "Batches, fight camps and members who pay by the month or by the term.", photo: "boxing", tags: ["Batches", "Term fees", "Coaches"], points: ["Plans for any length", "Coaches log sessions, not money", "Who missed training this week"] },
  { id: "trainers", title: "Personal trainers", text: "Your clients, sessions and progress, without a diary or a spreadsheet.", photo: "coach", tags: ["Clients", "Sessions", "Progress"], points: ["Training log per client", "Weight chart clients can see", "Diet and workout plans"] },
  { id: "studios", title: "Yoga and small studios", text: "Small groups, simple billing and members who like to see their own progress.", photo: "cardio", tags: ["Small groups", "Simple fees"], points: ["Free for up to 50 members", "Member page on their phone", "Freeze plans for travel"] },
  { id: "chains", title: "Gyms with branches", text: "Every branch with its own members, team and money, from one sign-in.", photo: "floor", tags: ["Branches", "Teams", "Reports"], points: ["Switch branches from the top bar", "A team per branch", "Reports for each branch"] },
  { id: "new", title: "New gyms", text: "Start with good habits from your very first member.", photo: "liftTrainer", tags: ["Launch", "Leads"], points: ["Track enquiries before you open", "Set your plans once", "Grow into Pro when ready"] },
];

const FAQ = [
  { q: "Can one person run Tallyo alone?", a: "Yes. Many small gyms start with just the owner. Add a front desk or trainers later." },
  { q: "Does it work for classes and batches?", a: "Yes. Create plans for each batch or term. Attendance and dues work the same way." },
  { q: "Can trainers use it for their own clients?", a: "Yes. Trainers see their assigned members, log sessions and weight, and never see fees." },
  { q: "We have three branches. Is that one account?", a: "One sign-in, a gym for each branch. Switch between them from the top bar." },
];

export default function SolutionsPage() {
  return (
    <>
      <PageHero photo="groupClass" eyebrow="Solutions" title={<>Made for gyms, <Em>studios and trainers.</Em></>} text="However your gym runs, Tallyo fits around it. Pick the one closest to yours.">
        <PrimaryLink />
      </PageHero>

      <section aria-labelledby="who-title" className="py-20">
        <Container>
          <h2 id="who-title" className="sr-only">
            Who Tallyo is for
          </h2>
          <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {SOLUTIONS.map((s, i) => (
              <li key={s.id} id={s.id} className="scroll-mt-24">
                <Reveal delay={(i % 3) * 0.08} className="h-full">
                  <article aria-labelledby={`${s.id}-title`} className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] transition-[border-color,box-shadow] duration-300 hover:border-[#f26b1d]/40 hover:shadow-xl hover:shadow-black/10">
                    <div className="relative">
                      <Photo name={s.photo} className="aspect-[16/9] [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105" sizes="(min-width: 1536px) 33vw, (min-width: 768px) 50vw, 100vw" />
                      <ul className="absolute bottom-4 left-4 flex flex-wrap gap-1.5">
                        {s.tags.map((t) => (
                          <li key={t} className="rounded-full bg-[#121418]/70 px-2.5 py-1 text-xs font-medium text-[#fff] backdrop-blur">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-1 flex-col gap-4 p-7 sm:p-8">
                      <h3 id={`${s.id}-title`} className="text-2xl font-semibold tracking-tight">
                        {s.title}
                      </h3>
                      <p className="text-[var(--muted)]">{s.text}</p>
                      <ul className="mt-auto flex flex-col gap-2.5 border-t border-[var(--line)] pt-5">
                        {s.points.map((p) => (
                          <li key={p} className="flex items-start gap-2 text-[var(--ink-2)]">
                            <CircleCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[var(--good)]" />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="sol-title" className="border-y border-[var(--line)] bg-[var(--sidebar)] py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <SectionHead id="sol-title" title={<>Not sure which fits? <Em>All of them do.</Em></>} text="Every plan includes members, payments, receipts and attendance. Pro adds your team, reports and more." />
          <dl className="grid grid-cols-3 gap-3">
            {[
              ["50", "members free"],
              ["₹150", "a month for Pro"],
              ["14", "days of Pro free"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 text-center">
                <dt className="sr-only">{l}</dt>
                <dd>
                  <span className="block text-3xl font-semibold tracking-tight sm:text-4xl">{n}</span>
                  <span className="mt-1 block text-sm text-[var(--muted)]">{l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
      <Faq items={FAQ} />
      <FinalCta />
    </>
  );
}

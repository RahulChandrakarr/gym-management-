import type { Metadata } from "next";
import { HeartHandshake, MapPin, Sparkles } from "lucide-react";
import { Container, Em, FinalCta, PageHero, Photo, SectionHead } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Our story · Tallyo" };

const VALUES: [React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>, string, string][] = [
  [MapPin, "Built for India", "Rupees, UPI, WhatsApp and the way Indian gyms actually run."],
  [Sparkles, "Simple first", "If the front desk needs training to use it, we have not finished it."],
  [HeartHandshake, "Fair pricing", "Free for small gyms. Pro costs less than one member's monthly fee."],
];

export default function AboutPage() {
  return (
    <>
      <PageHero photo="coach" eyebrow="Our story" title={<>Gyms deserve better <Em>than a register.</Em></>} text="Tallyo started with a simple question: why do so many gyms still run on notebooks, spreadsheets and phone calls?" />
      <section aria-labelledby="story-title" className="py-20">
        <Container className="grid items-center gap-16 lg:grid-cols-2 xl:gap-24">
          <div className="relative">
            <Photo name="coachIndia" className="aspect-[4/3] rounded-[2rem]" sizes="(min-width: 1024px) 50vw, 100vw" />
            <div className="absolute -bottom-6 left-6 right-6 grid grid-cols-3 gap-3 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xl shadow-black/10 sm:left-10 sm:right-auto sm:p-5">
              {[
                ["2026", "started"],
                ["17", "tools"],
                ["₹0", "to start"],
              ].map(([n, l]) => (
                <p key={l} className="text-center sm:px-3">
                  <span className="block text-2xl font-semibold tracking-tight sm:text-3xl">{n}</span>
                  <span className="text-sm text-[var(--muted)]">{l}</span>
                </p>
              ))}
            </div>
          </div>
          <div>
            <SectionHead eyebrow="Why we built it" id="story-title" title="One screen for the whole gym" />
            <div className="mt-6 flex flex-col gap-4 text-lg leading-relaxed text-[var(--muted)]">
              <p>We watched gym owners lose members every month, not because people stopped wanting to train, but because nobody reminded them to renew.</p>
              <p>Software for gyms was either built for big chains abroad or too complicated for a busy front desk. So we built Tallyo: members, fees, attendance and reminders in one place, priced for Indian gyms.</p>
              <p>We are a small team, and we read every message. Tell us what your gym needs next.</p>
            </div>
          </div>
        </Container>
      </section>
      <section aria-labelledby="values-title" className="border-y border-[var(--line)] bg-[var(--sidebar)] py-20">
        <Container>
          <SectionHead center eyebrow="What we care about" id="values-title" title={<>Three things <Em>we won&apos;t change.</Em></>} />
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {VALUES.map(([I, t, d], i) => (
              <li key={t} className="group relative flex min-h-[280px] flex-col overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-8 transition-[border-color,box-shadow] duration-300 hover:border-[#f26b1d]/40 hover:shadow-xl hover:shadow-black/5">
                <span aria-hidden className="pointer-events-none absolute -right-4 -top-8 text-[9rem] font-semibold leading-none text-[var(--line)]">{i + 1}</span>
                <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f26b1d]/12 text-[var(--accent-ink)]">
                  <I aria-hidden className="h-6 w-6" />
                </span>
                <h3 className="relative mt-auto pt-10 text-2xl font-semibold tracking-tight">{t}</h3>
                <p className="relative mt-2 text-lg text-[var(--muted)]">{d}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <FinalCta />
    </>
  );
}

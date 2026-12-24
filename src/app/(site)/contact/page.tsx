import type { Metadata } from "next";
import { CalendarClock, Mail, MessageCircle } from "lucide-react";
import { Container, FinalCta, PageHero, Photo } from "@/components/site/blocks";
import { DraftNote } from "@/components/site/prose";
import { CONTACT } from "@/components/site/site-footer";

export const metadata: Metadata = { title: "Contact · Tallyo" };

const WAYS: [React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>, string, string, string][] = [
  [MessageCircle, "WhatsApp", "The fastest way to reach us. A person replies, usually within a few hours.", CONTACT.whatsapp],
  [Mail, "Email", "For bills, data requests and anything longer.", CONTACT.email],
  [CalendarClock, "Free setup call", "Send your member list and we will set up your gym with you, in Hindi or English.", "Ask on WhatsApp"],
];

export default function ContactPage() {
  return (
    <>
      <PageHero photo="cardio" eyebrow="Contact" title="Talk to a person." text="Questions, setup help or feedback: we read every message." />
      <section aria-label="Ways to reach us" className="py-16">
        <Container className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          <div className="flex flex-col gap-4">
            <DraftNote>Placeholder contact details: replace them with your real WhatsApp number and email before launch.</DraftNote>
            <ul className="flex flex-col gap-4">
              {WAYS.map(([I, t, d, v], i) => (
                <li key={t} className="group grid gap-5 rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] p-7 transition-[border-color,box-shadow] duration-300 hover:border-[#f26b1d]/40 hover:shadow-xl hover:shadow-black/5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f26b1d]/12 text-[var(--accent-ink)] transition-colors group-hover:bg-[#f26b1d] group-hover:text-[#121418]">
                    <I aria-hidden className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{t}</h2>
                    <p className="mt-1 text-[var(--muted)]">{d}</p>
                    <p className="mt-3 text-lg font-semibold text-[var(--ink)]">{v}</p>
                  </div>
                  <span aria-hidden className="hidden font-mono text-sm text-[var(--muted)] sm:block">0{i + 1}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative min-h-[420px] overflow-hidden rounded-[2rem]">
            <Photo name="coachIndia" className="absolute inset-0 h-full w-full" sizes="(min-width: 1024px) 45vw, 100vw" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#121418]/90 via-[#121418]/30 to-transparent" />
            <dl className="absolute inset-x-5 bottom-5 grid grid-cols-2 gap-3 sm:inset-x-8 sm:bottom-8">
              {[
                ["Reply time", "A few hours"],
                ["Hours", "Mon to Sat, 9 to 8"],
                ["Languages", "Hindi, English"],
                ["Based in", CONTACT.city],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-[#fff]/15 bg-[#121418]/55 p-4 backdrop-blur-md">
                  <dt className="text-sm text-[#fff]/70">{k}</dt>
                  <dd className="mt-1 text-lg font-semibold text-[#fff]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>
      <FinalCta />
    </>
  );
}

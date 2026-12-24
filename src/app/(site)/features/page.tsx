import type { Metadata } from "next";
import { CircleCheck, Clock, Globe, IndianRupee, Lock, Moon, Printer, Smartphone, Users } from "lucide-react";
import { MemberScreen, PhoneFrame, ReceiptArt, ReminderArt, ReportArt, SeatsArt } from "@/components/home/graphics";
import { JoinArt, RolesArt } from "@/components/site/art";
import { Container, Em, FinalCta, PageHero, PrimaryLink, SecondaryLink, SectionHead } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";

export const metadata: Metadata = { title: "Features · Tallyo", description: "Members, payments, attendance, WhatsApp follow-ups, reports, team roles and a member app." };

const FEATURES: { id: string; eyebrow: string; title: string; text: string; points: string[]; art: React.ReactNode }[] = [
  { id: "members", eyebrow: "Members", title: "Every member, one tidy profile", text: "Name, phone, plan, payments, visits, trainer, weight and notes on one page. Search the whole gym in a second.", points: ["Plans with automatic end dates", "Freeze a plan for travel or injury", "Import your list from Excel or CSV"], art: <JoinArt /> },
  { id: "payments", eyebrow: "Payments and receipts", title: "Fees in, dues out, nothing lost", text: "Take cash, UPI, card or bank transfer, in full or in parts. Tallyo shows what each member still owes.", points: ["Receipts to print or send", "Reversals keep a reason; nothing is deleted", "Collections by day and month"], art: <ReceiptArt /> },
  { id: "attendance", eyebrow: "Attendance", title: "Mark attendance like picking seats", text: "Every member is a seat on one screen. Tap for present, tap again to undo, from the front desk phone.", points: ["Busy hours chart", "Visits on each profile", "Who has not come in a while"], art: <SeatsArt /> },
  { id: "follow-ups", eyebrow: "WhatsApp follow-ups", title: "The right message to the right member", text: "Lists of who is expiring, who owes money and who stopped coming, each with a WhatsApp message ready to send.", points: ["One tap opens WhatsApp", "Mark who was contacted", "Leads with a call list for today"], art: <ReminderArt /> },
  { id: "reports", eyebrow: "Reports and Excel", title: "Know your numbers without the maths", text: "Income against expenses, renewal rate, busy hours and new members, month by month.", points: ["Expenses: rent, salaries, bills", "Download everything in Excel", "Charts with table views"], art: <ReportArt /> },
  { id: "team", eyebrow: "Team and roles", title: "Everyone sees only their part", text: "Invite your front desk and trainers by email. Owners see everything; trainers never see money.", points: ["Owner, front desk and trainer roles", "Change a role or remove access instantly", "Every branch with its own team"], art: <RolesArt /> },
  {
    id: "member-app",
    eyebrow: "Member app",
    title: "A page of their own for every member",
    text: "Members open Tallyo in their phone's browser to see days left, visits, payments, diet and workouts.",
    points: ["No app to install", "They log their own workouts and weight", "Fewer “how many days left?” questions"],
    art: (
      <div className="mx-auto w-56">
        <PhoneFrame>
          <MemberScreen compact />
        </PhoneFrame>
      </div>
    ),
  },
];

const EVERYWHERE: [React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>, string, string][] = [
  [Smartphone, "Phone first", "Every screen works on a small phone."],
  [IndianRupee, "Rupees and UPI", "Indian formats, dates and time."],
  [Lock, "Private per gym", "Each gym's data is kept apart."],
  [Users, "Unlimited staff on Pro", "Add your whole team."],
  [Printer, "Prints cleanly", "Receipts print black on white."],
  [Moon, "Day and night mode", "Easy on the eyes after dark."],
  [Clock, "Fast", "Built for a busy evening shift."],
  [Globe, "Any browser", "Android, iPhone, Windows or Mac."],
];

export default function FeaturesPage() {
  return (
    <>
      <PageHero photo="interior" eyebrow="Features" title={<>Everything the front desk does, <Em>in one place.</Em></>} text="Seven parts that work together, for the owner, the front desk, trainers and members.">
        <PrimaryLink />
        <SecondaryLink href="/pricing" onDark>
          See pricing
        </SecondaryLink>
      </PageHero>

      <nav aria-label="On this page" className="sticky top-16 z-20 border-b border-[var(--line)] bg-[var(--bg)]/90 backdrop-blur">
        <Container>
          <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 py-2 text-sm [scrollbar-width:none]">
            {FEATURES.map((f) => (
              <li key={f.id}>
                <a href={`#${f.id}`} className="block whitespace-nowrap rounded-lg px-3 py-1.5 font-medium text-[var(--ink-2)] hover:bg-[var(--tint)] hover:text-[var(--ink)]">
                  {f.eyebrow}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {FEATURES.map((f, i) => (
        <section key={f.id} id={f.id} aria-labelledby={`${f.id}-title`} className={`scroll-mt-32 py-14 lg:py-20 ${i % 2 ? "border-y border-[var(--line)] bg-[var(--sidebar)]" : ""}`}>
          <Container className={`grid items-center gap-10 xl:gap-16 ${i % 2 ? "lg:grid-cols-[1.25fr_1fr]" : "lg:grid-cols-[1fr_1.25fr]"}`}>
            <Reveal className={i % 2 ? "lg:order-2" : ""}>
              <SectionHead eyebrow={f.eyebrow} id={`${f.id}-title`} title={f.title} text={f.text} />
              <ul className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {f.points.map((p) => (
                  <li key={p} className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-sm font-medium text-[var(--ink-2)] sm:flex-col lg:flex-row xl:flex-col">
                    <CircleCheck aria-hidden className="h-5 w-5 shrink-0 text-[var(--good)]" />
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.15} className="relative flex min-h-[300px] min-w-0 items-center overflow-hidden rounded-[2.5rem] border border-[var(--line)] bg-gradient-to-br from-[var(--warm)] to-[var(--surface)] p-6 shadow-2xl shadow-black/5 sm:p-12 lg:min-h-[520px]">
              <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#f26b1d]/20 blur-3xl" />
              <div className="relative mx-auto w-full max-w-xl lg:[zoom:1.15] xl:[zoom:1.3]">{f.art}</div>
            </Reveal>
          </Container>
        </section>
      ))}

      <section aria-labelledby="everywhere-title" className="py-20">
        <Container>
          <SectionHead center eyebrow="In every part" id="everywhere-title" title={<>Built into <Em>every screen.</Em></>} />
          <ul className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {EVERYWHERE.map(([I, t, d]) => (
              <li key={t} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-[#f26b1d]/40">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f26b1d]/12 text-[var(--accent-ink)]">
                  <I aria-hidden className="h-5 w-5" />
                </span>
                <p className="mt-4 text-lg font-semibold">{t}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{d}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      <FinalCta />
    </>
  );
}

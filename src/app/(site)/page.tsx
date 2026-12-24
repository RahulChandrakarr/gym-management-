import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  BookX,
  CalendarCheck,
  CircleCheck,
  FileSpreadsheet,
  Flame,
  IndianRupee,
  MessageCircle,
  PencilLine,
  PhoneOff,
  Smartphone,
  Upload,
  Users,
  type LucideIcon,
} from "lucide-react";
import { HeroVisual, MemberScreen, PhoneFrame, ReceiptArt, ReminderArt, SeatsArt, WeightArt } from "@/components/home/graphics";
import { PricingPlans } from "@/components/home/pricing-plans";
import { BrandArt, HistoryArt, JoinArt, LeadsArt, RenewArt, RolesArt } from "@/components/site/art";
import { Container, Em, Faq, Photo, SectionHead } from "@/components/site/blocks";
import { SavingsCalculator, ToolTabs, type ToolGroup } from "@/components/site/interactive";
import { CardMarquee, Marquee } from "@/components/site/marquee";
import { CountUp, HeroSlideshow, HorizontalGallery, MotionRoot, Parallax, Reveal, SpotlightCard, StickyStory, WordReveal, ZoomPhoto, type GalleryItem, type StoryStep } from "@/components/site/motion";
import { SIGN_UP } from "@/components/site/site-data";
import { getTiers } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Tallyo · Gym management made simple",
  description: "Members, renewals, fees, attendance and WhatsApp follow-ups for your gym, in one place.",
};

const OLD_WAY: [LucideIcon, string][] = [
  [BookX, "Attendance in a paper register nobody can search"],
  [FileSpreadsheet, "Fees spread over notebooks and spreadsheets"],
  [PhoneOff, "Calling members one by one about renewals"],
  [Flame, "Plans that quietly lapse and members who drift away"],
];
const NEW_WAY = ["Tap a seat to mark someone present", "Every payment, due and receipt in one place", "A ready WhatsApp message for everyone who is due", "Lists of who is expiring, owing or not visiting"];

const AREAS: { icon: LucideIcon; title: string; count: string; text: string; href: string; art: React.ReactNode }[] = [
  { icon: Users, title: "Members", count: "Unlimited on Pro", text: "Profiles, plans, history and notes.", href: "/features#members", art: <MiniRows rows={["Arjun · Quarterly", "Sana · Monthly", "Meera · Yearly"]} /> },
  { icon: IndianRupee, title: "Payments", count: "4 ways to pay", text: "Cash, UPI, card, bank and part payments.", href: "/features#payments", art: <MiniRows rows={["₹1,500 · UPI", "₹3,000 · Cash", "₹800 due"]} /> },
  { icon: CalendarCheck, title: "Attendance", count: "1 tap a visit", text: "Every member on one seat grid.", href: "/features#attendance", art: <MiniSeats /> },
  { icon: BellRing, title: "Follow-ups", count: "Ready messages", text: "Who is due, expiring or not visiting.", href: "/features#follow-ups", art: <MiniRows rows={["3 expire this week", "5 owe money", "4 not seen in 10 days"]} /> },
];

const STEPS: StoryStep[] = [
  { tab: "Enquiry", title: "Never lose a walk-in again", text: "Every enquiry goes on a list with where they came from and what they want. Tallyo tells you who to call today.", points: ["Walk-in, phone and Instagram leads", "A call list for today", "Turn a lead into a member in one tap"], art: <LeadsArt /> },
  { tab: "Join", title: "Add a member in under a minute", text: "Name, phone and plan. The end date is worked out for you, and the member can sign in to their own page.", points: ["Plans with your prices", "Start today or any date", "Import your old list from Excel"], art: <JoinArt /> },
  { tab: "Pay", title: "Collect fees any way they pay", text: "Cash, UPI, card or bank transfer, in full or in parts. Every payment gets a receipt you can print or send.", points: ["Part payments and dues", "Receipts with your gym's name", "Payments are never deleted"], art: <ReceiptArt /> },
  { tab: "Check in", title: "Attendance like picking seats", text: "Every member is a seat on one screen. Tap to mark them present, tap again to undo.", points: ["Busy hours by the hour", "Visits on each member's page", "Works on the front desk phone"], art: <SeatsArt /> },
  { tab: "Remind", title: "WhatsApp the right people", text: "Tallyo lists who is expiring, who owes money and who stopped coming, with a message ready to send.", points: ["One tap opens WhatsApp", "Mark who you contacted", "You decide what is sent"], art: <ReminderArt /> },
  { tab: "Renew", title: "Watch renewals go up", text: "See your renewal rate, income and expenses month by month, and download it all in Excel.", points: ["Renewal rate for 30 days", "Income against expenses", "Excel export for your CA"], art: <RenewArt /> },
];

const GALLERY: GalleryItem[] = [
  { photo: "pressIndia", title: "Strength gyms", text: "Busy floors, monthly plans, a front desk that never stops.", href: "/solutions#strength" },
  { photo: "punchingBag", title: "Boxing and MMA", text: "Batches, term fees and coaches who never see money.", href: "/solutions#boxing" },
  { photo: "coach", title: "Personal trainers", text: "Clients, sessions and progress in one log.", href: "/solutions#trainers" },
  { photo: "yoga", title: "Yoga and studios", text: "Small groups and simple billing.", href: "/solutions#studios" },
  { photo: "groupClass", title: "Group classes", text: "Plans for every batch, attendance in seconds.", href: "/solutions#studios" },
  { photo: "interior", title: "Gyms with branches", text: "Every branch from one sign-in.", href: "/solutions#chains" },
  { photo: "liftTrainer", title: "New gyms", text: "Good habits from your very first member.", href: "/solutions#new" },
];

const STARTS: { icon: LucideIcon; title: string; text: string; cta: string; href: string; chips: string[] }[] = [
  { icon: PencilLine, title: "Start fresh", text: "Create your gym, set your plans and add members as they walk in.", cta: "Create your gym", href: SIGN_UP, chips: ["2 minutes", "No card needed"] },
  { icon: Upload, title: "Bring your Excel list", text: "Upload your sheet. Tallyo shows which rows are ready and which need fixing before anything is saved.", cta: "See how import works", href: "/features#members", chips: [".xlsx", ".csv", "Template included"] },
  { icon: MessageCircle, title: "Let us set it up", text: "Send us your member list on WhatsApp and we will set up your gym with you on a call.", cta: "Talk to us", href: "/contact", chips: ["Free", "Hindi or English"] },
];

const PILLS = ["Monthly plan", "Quarterly plan", "Yearly plan", "Personal training", "Ladies batch", "Morning batch", "Couple plan", "Student offer", "Locker fee", "Admission fee", "Part payment", "UPI receipt", "Diet chart", "Workout plan", "Weight log", "Freeze for travel", "Trial class", "Walk-in enquiry", "Birthday wish", "Expiring this week", "Dues list", "Not visiting", "Trainer sessions", "Rent and salaries", "Electricity bill", "Busy hours", "Renewal rate", "Excel export", "Second branch", "Front desk login"];

const TOOLS: ToolGroup[] = [
  {
    label: "Front desk",
    tools: [
      { name: "Member list", replaces: "the register", tags: ["Search", "Filters", "Notes"] },
      { name: "Seat-grid attendance", replaces: "a sign-in sheet", tags: ["1 tap", "Undo"] },
      { name: "Fee collection", replaces: "a receipt book", tags: ["Cash", "UPI", "Card"] },
      { name: "Receipts", replaces: "carbon copies", tags: ["Print", "WhatsApp"] },
      { name: "Lead tracker", replaces: "sticky notes", tags: ["Call list", "Convert"] },
      { name: "Follow-up list", replaces: "phone calls", tags: ["WhatsApp", "Mark done"] },
    ],
  },
  {
    label: "Coaching",
    tools: [
      { name: "Training log", replaces: "a trainer's diary", tags: ["Sessions", "Notes"] },
      { name: "Weight tracker", replaces: "a chart on the wall", tags: ["Graph", "Member sees it"] },
      { name: "Diet and workout plans", replaces: "printed sheets", tags: ["Per member"] },
      { name: "Trainer assignments", replaces: "memory", tags: ["Clients", "Profiles"] },
      { name: "Member app", replaces: "“how many days left?”", tags: ["Phone", "No install"] },
    ],
  },
  {
    label: "Back office",
    tools: [
      { name: "Reports", replaces: "month-end maths", tags: ["Income", "Busy hours"] },
      { name: "Expenses", replaces: "a cash diary", tags: ["Rent", "Salaries", "Bills"] },
      { name: "Excel export", replaces: "copying by hand", tags: [".xlsx"] },
      { name: "Excel import", replaces: "typing it all again", tags: [".xlsx", ".csv"] },
      { name: "Team accounts", replaces: "sharing one password", tags: ["Roles"] },
      { name: "Branches", replaces: "a notebook per branch", tags: ["Switch in 1 tap"] },
    ],
  },
];

const WORKS_WITH = ["UPI", "Cash", "Debit and credit cards", "Bank transfer", "WhatsApp", "Excel", "CSV", "Google Sheets", "Printers", "PDF receipts", "Android phones", "iPhone", "Windows", "Mac", "Any browser"];

// Placeholders until real gyms send quotes: each card is labelled "Sample review" on the page.
const REVIEWS = [
  { quote: "Renewals used to slip every month. Now the front desk sends the reminders before lunch.", name: "Gym owner", role: "Strength gym, Pune", initials: "GO" },
  { quote: "Trainers mark attendance and log sessions, and they never see the fees. That alone sold me.", name: "Studio owner", role: "Boxing club, Mumbai", initials: "SO" },
  { quote: "We imported 400 members from Excel in ten minutes, mistakes and all.", name: "Branch manager", role: "Two branches, Bengaluru", initials: "BM" },
  { quote: "Members stopped asking how many days are left. They just check their phone.", name: "Front desk lead", role: "Family gym, Indore", initials: "FD" },
  { quote: "Month-end used to take a weekend. Now I download one Excel file for my CA.", name: "Gym owner", role: "CrossFit box, Delhi", initials: "CO" },
  { quote: "The seat grid is so fast that the evening rush no longer queues at the desk.", name: "Gym owner", role: "Ladies gym, Jaipur", initials: "LG" },
];

const FAQ = [
  { q: "What is Tallyo?", a: "Tallyo is gym management software for India: members, plans, fees, attendance, WhatsApp follow-ups, reports and a page for each member, in one app that runs on any phone or computer." },
  { q: "Who is it for?", a: "Independent gyms, boxing and MMA clubs, yoga studios, personal trainers and gyms with more than one branch." },
  { q: "What does it replace?", a: "The attendance register, the receipt book, the fee spreadsheet and the daily round of renewal calls." },
  { q: "Do my members need to install an app?", a: "No. Tallyo runs in the phone's browser. Members sign in with the email you added and see their plan, visits, payments and workouts." },
  { q: "Are WhatsApp reminders sent automatically?", a: "Tallyo writes the message for each member who is due. One tap opens WhatsApp with it filled in, so you stay in control." },
  { q: "Is it free?", a: "Yes for small gyms: up to 50 members and one branch, free forever. Pro is ₹150 a month, or ₹100 a month paid yearly, and every new gym gets 14 days of Pro." },
];

function MiniRows({ rows }: { rows: string[] }) {
  return (
    <ul aria-hidden className="flex flex-col gap-2">
      {rows.map((r) => (
        <li key={r} className="truncate rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink-2)]">
          {r}
        </li>
      ))}
    </ul>
  );
}

function MiniSeats() {
  const on = [0, 2, 3, 5, 6, 9, 10, 11];
  return (
    <div aria-hidden className="grid grid-cols-6 gap-2">
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className={`h-9 rounded-lg ${on.includes(i) ? "bg-[#e76624]" : "border border-[var(--line-2)]"}`} />
      ))}
    </div>
  );
}

function ReviewCard({ r }: { r: (typeof REVIEWS)[number] }) {
  return (
    <figure className="flex h-full w-[320px] flex-col justify-between gap-6 rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 sm:w-[400px]">
      <div>
        <span className="rounded-md bg-[var(--tint-2)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">Sample review</span>
        <blockquote className="mt-4 text-lg text-[var(--ink-2)]">“{r.quote}”</blockquote>
      </div>
      <figcaption className="flex items-center gap-3">
        <span aria-hidden className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f26b1d]/15 text-sm font-semibold text-[var(--accent-ink)]">
          {r.initials}
        </span>
        <span>
          <span className="block font-semibold text-[var(--ink)]">{r.name}</span>
          <span className="block text-sm text-[var(--muted)]">{r.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

async function Pricing() {
  const tiers = await getTiers();
  const pro = tiers.find((t) => t.id === "PRO");
  return (
    <>
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_minmax(320px,400px)] xl:gap-10">
        <PricingPlans tiers={tiers} signUp={SIGN_UP} />
        <aside aria-labelledby="included-title" className="overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--surface)] xl:sticky xl:top-28 xl:mt-10">
          <Photo name="kettlebells" className="aspect-[16/9]" sizes="(min-width: 1280px) 400px, 100vw" />
          <div className="p-7">
            <h3 id="included-title" className="text-xl font-semibold tracking-tight">
              Every plan includes
            </h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              {["No setup fee, no card to start", "Record fees paid in cash, UPI or card", "Your data, ready to download in Excel", "Help on WhatsApp, in Hindi or English", "Works on any phone or computer", "Start on Free, move to Pro when you grow"].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[var(--ink-2)]">
                  <CircleCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[var(--good)]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <div className="pt-24">
        <SectionHead center eyebrow="Is it worth it?" id="savings-title" title={<>One saved renewal <Em>pays for a month.</Em></>} text="Move the sliders to your gym's numbers and see what forgotten renewals cost you." />
        <SavingsCalculator proMonthlyPaise={pro?.monthlyPricePaise ?? 15000} />
      </div>
    </>
  );
}

export default function Home() {
  return (
    <MotionRoot>
      {/* Hero: full-screen photos with the product floating over them */}
      <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
        <HeroSlideshow photos={["interior", "pressIndia", "groupClass", "punchingBag", "womanBarbell"]} />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/25" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--bg)] to-transparent" />
        <Container className="relative grid min-h-[calc(100svh-4rem)] items-center gap-14 pb-36 pt-14 lg:grid-cols-[1.15fr_1fr] lg:pt-10">
          <div className="flex flex-col gap-7">
            <Reveal y={12}>
              <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#fff]/20 bg-[#fff]/10 px-3 py-1.5 text-xs font-semibold text-[#fff] backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#ff8a4c] opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff8a4c]" />
                </span>
                Made for gyms in India
              </p>
            </Reveal>
            <div>
              <WordReveal
                id="hero-title"
                className="text-[clamp(2.6rem,5.4vw,6.25rem)] font-semibold leading-[0.98] tracking-tight text-[#fff]"
                accentClass="font-serif font-normal italic text-[#ff9a5c]"
                lines={[{ text: "Where gyms keep" }, { text: "every member," }, { text: "and every rupee.", accent: true }]}
              />
            </div>
            <Reveal delay={0.5}>
              <p className="max-w-xl text-lg text-[#fff]/80 sm:text-xl">Add members, collect fees, mark attendance and send WhatsApp reminders to everyone who is due. One app for the owner, the front desk, trainers and members.</p>
            </Reveal>
            <Reveal delay={0.65} className="flex flex-col gap-3 sm:flex-row">
              <Link href={SIGN_UP} className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-[#f26b1d] px-7 py-4 text-lg font-semibold text-[#121418] shadow-2xl shadow-[#f26b1d]/30 hover:bg-[#ff7d33]">
                Start free
                <ArrowRight aria-hidden className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-1" />
              </Link>
              <a href="#tour" className="inline-flex items-center justify-center rounded-2xl border border-[#fff]/25 bg-[#fff]/10 px-7 py-4 text-lg font-semibold text-[#fff] backdrop-blur hover:bg-[#fff]/20">
                Take the tour
              </a>
            </Reveal>
          </div>
          <Reveal delay={0.4} y={40}>
            <Parallax offset={50}>
              <HeroVisual />
            </Parallax>
          </Reveal>
        </Container>
        <Container className="relative -mt-28 pb-6">
          <dl className="grid grid-cols-2 overflow-hidden rounded-3xl border border-[var(--line-2)] bg-[var(--surface)]/80 backdrop-blur-xl lg:grid-cols-4">
            {[
              { n: <CountUp to={150} prefix="₹" />, l: "a month for Pro, or ₹100 paid yearly" },
              { n: <CountUp to={50} />, l: "members free, forever" },
              { n: <CountUp to={14} suffix=" days" />, l: "of Pro for every new gym" },
              { n: <CountUp to={17} />, l: "tools in one app" },
            ].map((s, i) => (
              <div key={i} className="border-[var(--line)] p-5 sm:p-7 [&:nth-child(n+3)]:border-t lg:[&:nth-child(n+2)]:border-l lg:[&:nth-child(n+3)]:border-t-0 [&:nth-child(even)]:border-l">
                <dt className="sr-only">{s.l}</dt>
                <dd>
                  <span className="block text-3xl font-semibold tracking-tight sm:text-5xl">{s.n}</span>
                  <span className="mt-1 block text-sm text-[var(--muted)]">{s.l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Works with */}
      <section aria-label="Works with" className="py-10">
        <Marquee items={WORKS_WITH} />
      </section>

      {/* Split screen: each old habit beside what replaces it */}
      <section aria-labelledby="why-title" className="grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative min-h-[55svh] lg:min-h-full">
          <ZoomPhoto name="dumbbells" sizes="(min-width: 1024px) 45vw, 100vw" className="absolute inset-0" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <Reveal delay={0.2} className="absolute bottom-6 left-4 right-4 sm:bottom-10 sm:left-10 sm:right-auto sm:w-80">
            <div className="rounded-3xl border border-[#fff]/15 bg-[#121418]/70 p-5 text-[#fff] backdrop-blur-xl">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#fff]/70">This week at Iron Den</p>
              <p className="mt-2 text-4xl font-semibold tracking-tight">
                <CountUp to={12} /> renewals
              </p>
              <p className="mt-1 text-sm text-[#fff]/75">from WhatsApp reminders, with no phone calls.</p>
              <div aria-hidden className="mt-4 flex h-10 items-end gap-1.5">
                {[30, 45, 38, 60, 52, 75, 90].map((h, i) => (
                  <span key={i} className="flex-1 rounded-t bg-[#f26b1d]" style={{ height: `${h}%`, opacity: 0.5 + i * 0.08 }} />
                ))}
              </div>
            </div>
          </Reveal>
        </div>
        <div className="flex flex-col justify-center gap-12 px-4 py-20 sm:px-8 lg:px-16 lg:py-28 xl:px-24">
          <Reveal>
            <SectionHead eyebrow="Why Tallyo" id="why-title" title={<>Put the register <Em>away.</Em></>} text="Most gyms still run on a notebook, a spreadsheet and a lot of phone calls. Tallyo replaces all three." />
          </Reveal>
          <div>
            <div aria-hidden className="mb-3 hidden grid-cols-[1fr_auto_1fr] gap-4 px-6 text-xs font-semibold uppercase tracking-[0.08em] sm:grid">
              <span className="text-[var(--muted)]">The old way</span>
              <span className="w-10" />
              <span className="text-[var(--accent-ink)]">With Tallyo</span>
            </div>
            <ul className="flex flex-col gap-3">
              {OLD_WAY.map(([I, old], i) => (
                <li key={old}>
                  <Reveal delay={i * 0.08}>
                    <div className="group grid items-center gap-3 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 transition-[border-color,box-shadow] duration-300 hover:border-[#f26b1d]/40 hover:shadow-lg hover:shadow-black/5 sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:p-6">
                      <p className="flex items-start gap-3 text-[var(--muted)]">
                        <I aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
                        <span>
                          <span className="sr-only">Before: </span>
                          {old}
                        </span>
                      </p>
                      <span aria-hidden className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--muted)] transition-colors group-hover:bg-[#f26b1d] group-hover:text-[#121418] max-sm:hidden">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                      <p className="flex items-start gap-3 text-lg font-semibold text-[var(--ink)]">
                        <CircleCheck aria-hidden className="mt-1 h-5 w-5 shrink-0 text-[var(--good)]" />
                        <span>
                          <span className="sr-only">With Tallyo: </span>
                          {NEW_WAY[i]}
                        </span>
                      </p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Areas */}
      <section aria-labelledby="areas-title" className="py-24">
        <Container>
          <Reveal>
            <SectionHead eyebrow="Everything in one place" id="areas-title" title={<>Four things every gym <Em>runs on.</Em></>} />
          </Reveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {AREAS.map((a, i) => (
              <li key={a.title}>
                <Reveal delay={i * 0.08} className="h-full">
                  <SpotlightCard className="h-full">
                    <Link href={a.href} className="flex h-full min-h-[360px] flex-col gap-6 p-7 sm:p-8">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f26b1d]/12 text-[var(--accent-ink)]">
                          <a.icon aria-hidden className="h-6 w-6" />
                        </span>
                        <span className="rounded-full border border-[var(--line-2)] px-2.5 py-1 text-xs font-medium text-[var(--ink-2)]">{a.count}</span>
                      </div>
                      <div>
                        <p className="flex items-center gap-1.5 text-2xl font-semibold tracking-tight text-[var(--ink)]">
                          {a.title}
                          <ArrowRight aria-hidden className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                        </p>
                        <p className="mt-1 text-[var(--muted)]">{a.text}</p>
                      </div>
                      <div className="mt-auto">{a.art}</div>
                    </Link>
                  </SpotlightCard>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Scroll story */}
      <section id="tour" aria-labelledby="tour-title" className="scroll-mt-16 border-y border-[var(--line)] bg-[var(--sidebar)] py-24">
        <Container>
          <StickyStory
            steps={STEPS}
            heading={
              <Reveal>
                <SectionHead eyebrow="The tour" id="tour-title" title={<>From first enquiry <Em>to every renewal.</Em></>} text="Six steps every gym runs every day. Scroll through them to see how Tallyo handles each one." />
              </Reveal>
            }
          />
        </Container>
      </section>

      {/* Sideways photo gallery */}
      <HorizontalGallery
        items={GALLERY}
        heading={<SectionHead eyebrow="Solutions" id="gallery-title" title={<>Made for every kind <Em>of gym.</Em></>} text="Strength floors, fight clubs, studios and chains. Pick yours." />}
      />

      {/* Bento with photos */}
      <section id="features" aria-labelledby="bento-title" className="scroll-mt-16 py-24">
        <Container>
          <Reveal>
            <SectionHead eyebrow="Features" id="bento-title" title={<>Built for <Em>the front desk.</Em></>} text="The details that make a busy evening shift calm." />
          </Reveal>
          <ul className="mt-12 grid auto-rows-[minmax(280px,auto)] gap-4 md:grid-cols-2 xl:grid-cols-4">
            <li className="md:col-span-2">
              <Reveal className="h-full">
                <SpotlightCard className="h-full">
                  <div className="grid h-full gap-6 p-7 sm:grid-cols-2 sm:items-center">
                    <div>
                      <h3 className="text-2xl font-semibold">Your gym&apos;s name on everything</h3>
                      <p className="mt-2 text-[var(--muted)]">Receipts and member pages carry your gym&apos;s name, not ours.</p>
                    </div>
                    <BrandArt />
                  </div>
                </SpotlightCard>
              </Reveal>
            </li>
            <li className="relative overflow-hidden rounded-[2rem] md:row-span-2">
              <Photo name="kettlebells" className="absolute inset-0" sizes="(min-width: 1280px) 25vw, 50vw" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7">
                <p className="text-5xl font-semibold text-[#fff]">
                  <CountUp to={4} />
                </p>
                <p className="mt-1 text-lg font-semibold text-[#fff]">roles, one app</p>
                <p className="text-sm text-[#fff]/80">Owner, front desk, trainer and member each see only their part.</p>
              </div>
            </li>
            <li>
              <Reveal delay={0.1} className="h-full">
                <SpotlightCard className="h-full">
                  <div className="flex h-full flex-col gap-5 p-7">
                    <div>
                      <h3 className="text-xl font-semibold">Roles that keep money private</h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">Front desk collects fees; trainers never see them.</p>
                    </div>
                    <div className="mt-auto">
                      <RolesArt />
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            </li>
            <li>
              <Reveal className="h-full">
                <SpotlightCard className="h-full">
                  <div className="flex h-full flex-col gap-5 p-7">
                    <div>
                      <h3 className="text-xl font-semibold">Reminders that sound like you</h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">A ready message for each member who is due.</p>
                    </div>
                    <div className="mt-auto">
                      <ReminderArt />
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            </li>
            <li>
              <Reveal delay={0.1} className="h-full">
                <SpotlightCard className="h-full">
                  <div className="flex h-full flex-col gap-5 p-7">
                    <div>
                      <h3 className="text-xl font-semibold">A history nobody can erase</h3>
                      <p className="mt-1 text-sm text-[var(--muted)]">Mistakes are reversed with a reason.</p>
                    </div>
                    <div className="mt-auto">
                      <HistoryArt />
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
            </li>
            <li className="relative min-h-[280px] overflow-hidden rounded-[2rem]">
              <Photo name="womanBarbell" className="absolute inset-0" sizes="(min-width: 1280px) 25vw, 50vw" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <p className="absolute inset-x-0 bottom-0 p-7 text-lg font-semibold text-[#fff]">Progress members can see, on their own phone.</p>
            </li>
            <li className="md:col-span-2 xl:col-span-4">
              <Reveal className="h-full">
                <SpotlightCard className="h-full">
                  <div className="grid h-full gap-6 p-7 lg:grid-cols-[1fr_1.4fr] lg:items-center">
                    <div>
                      <h3 className="text-2xl font-semibold">Weight and workouts, logged together</h3>
                      <p className="mt-2 text-[var(--muted)]">Trainers log sessions and weight; members see the chart move.</p>
                    </div>
                    <WeightArt />
                  </div>
                </SpotlightCard>
              </Reveal>
            </li>
          </ul>
        </Container>
      </section>

      {/* Member app on a full-bleed photo */}
      <section aria-labelledby="members-title" className="relative isolate overflow-hidden">
        <ZoomPhoto name="ropes" className="absolute inset-0 -z-10" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />
        <Container className="grid items-center gap-12 py-24 lg:min-h-[85svh] lg:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <p className="text-sm font-semibold text-[#ff9a5c]">For members</p>
            <h2 id="members-title" className="mt-2 text-4xl font-semibold tracking-tight text-[#fff] sm:text-6xl">
              Their gym, <em className="font-serif font-normal italic text-[#ff9a5c]">in their pocket.</em>
            </h2>
            <p className="mt-4 max-w-xl text-lg text-[#fff]/80">Members open Tallyo in their phone&apos;s browser to see days left, visits, payments, their diet and workouts, and their trainer&apos;s notes.</p>
            <ul className="mt-8 grid max-w-xl gap-3 sm:grid-cols-2">
              {(
                [
                  [Smartphone, "No app to install"],
                  [CalendarCheck, "Days left and visits"],
                  [IndianRupee, "Payments and receipts"],
                  [FileSpreadsheet, "Diet and workout plans"],
                ] as [LucideIcon, string][]
              ).map(([I, t]) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl border border-[#fff]/15 bg-[#fff]/10 p-3.5 text-sm font-medium text-[#fff] backdrop-blur">
                  <I aria-hidden className="h-5 w-5 text-[#ff9a5c]" />
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
          <Parallax offset={60} className="mx-auto w-60 sm:w-72">
            <PhoneFrame>
              <MemberScreen />
            </PhoneFrame>
          </Parallax>
        </Container>
      </section>

      {/* Three ways to start */}
      <section aria-labelledby="start-title" className="py-24">
        <Container>
          <Reveal>
            <SectionHead center eyebrow="Getting started" id="start-title" title={<>Three ways <Em>to start.</Em></>} text="Begin empty, bring what you have, or let us do it with you." />
          </Reveal>
          <ol className="mt-14 grid gap-4 md:grid-cols-3">
            {STARTS.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 0.1} className="h-full">
                  <SpotlightCard className="h-full">
                    <div className="flex h-full flex-col gap-4 p-7">
                      <div className="flex items-center justify-between">
                        <span aria-hidden className="text-7xl font-semibold leading-none tracking-tight text-transparent [-webkit-text-stroke:1.5px_var(--line-2)]">
                          {i + 1}
                        </span>
                        <s.icon aria-hidden className="h-7 w-7 text-[var(--accent-ink)]" />
                      </div>
                      <h3 className="text-2xl font-semibold">{s.title}</h3>
                      <p className="text-[var(--muted)]">{s.text}</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {s.chips.map((c) => (
                          <li key={c} className="rounded-md bg-[var(--tint-2)] px-2 py-0.5 text-xs font-medium text-[var(--ink-2)]">
                            {c}
                          </li>
                        ))}
                      </ul>
                      <Link href={s.href} className="mt-auto inline-flex items-center gap-1 pt-2 font-semibold text-[var(--accent-ink)] hover:underline">
                        {s.cta} <ArrowRight aria-hidden className="h-4 w-4" />
                      </Link>
                    </div>
                  </SpotlightCard>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Everything a gym tracks */}
      <section aria-labelledby="pills-title" className="border-y border-[var(--line)] bg-[var(--sidebar)] py-20">
        <Container>
          <SectionHead center id="pills-title" title={<>Everything your gym <Em>keeps track of.</Em></>} text="Plans, batches, fees and lists you already use, all in one place." />
        </Container>
        <div className="mt-10 flex flex-col gap-3">
          <Marquee items={PILLS.slice(0, 15)} />
          <Marquee items={PILLS.slice(15)} reverse />
        </div>
      </section>

      {/* Tools */}
      <section aria-labelledby="tools-title" className="py-24">
        <Container>
          <Reveal>
            <SectionHead center eyebrow="17 tools in one" id="tools-title" title={<>A tool for every <Em>corner of your gym.</Em></>} text="Everything is included in one app, so nothing lives in a separate notebook." />
          </Reveal>
          <ToolTabs groups={TOOLS} />
        </Container>
      </section>

      {/* Pricing and savings */}
      <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 border-t border-[var(--line)] py-24">
        <Container>
          <Reveal>
            <SectionHead center eyebrow="Pricing" id="pricing-title" title={<>Simple pricing <Em>for every gym.</Em></>} text="Start free. Upgrade when your gym grows and you need your team, reports and more." />
          </Reveal>
          <div className="mt-12">
            <Pricing />
          </div>
        </Container>
      </section>

      {/* Reviews */}
      <section aria-labelledby="reviews-title" className="border-t border-[var(--line)] py-24">
        <Container>
          <SectionHead center eyebrow="Gym owners" id="reviews-title" title={<>What gyms say <Em>about Tallyo.</Em></>} text="Sample quotes for now. Real ones from our first gyms will replace them." />
        </Container>
        <div className="mt-12 flex flex-col gap-5">
          <CardMarquee label="Reviews" items={REVIEWS.slice(0, 3).map((r) => ({ key: r.quote, node: <ReviewCard r={r} /> }))} />
          <CardMarquee label="More reviews" reverse items={REVIEWS.slice(3).map((r) => ({ key: r.quote, node: <ReviewCard r={r} /> }))} />
        </div>
      </section>

      {/* Photo mosaic */}
      <section aria-label="Gyms like yours" className="px-4 sm:px-8 lg:px-12 2xl:px-16">
        <div className="mx-auto grid max-w-[1760px] auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[220px] md:grid-cols-4 xl:auto-rows-[260px]">
          <Photo name="groupClass" className="col-span-2 row-span-2 rounded-3xl" sizes="50vw" />
          <Photo name="boxing" className="rounded-3xl" sizes="25vw" />
          <Photo name="yoga" className="rounded-3xl" sizes="25vw" />
          <Photo name="coachIndia" className="rounded-3xl" sizes="25vw" />
          <Photo name="barbell" className="rounded-3xl" sizes="25vw" />
        </div>
      </section>

      <div id="faq" className="scroll-mt-16">
        <Faq items={FAQ} title="Questions about Tallyo." />
      </div>

      {/* Closing call to action on a full-bleed photo */}
      <section aria-labelledby="cta-title" className="px-4 pb-10 sm:px-8 lg:px-12 2xl:px-16">
        <div className="relative isolate mx-auto max-w-[1760px] overflow-hidden rounded-[2.5rem]">
          <ZoomPhoto name="nightGym" className="absolute inset-0 -z-10" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-[#c2410c]/90 via-black/70 to-black/80" />
          <div className="flex flex-col items-center px-6 py-24 text-center sm:py-32">
            <Reveal>
              <h2 id="cta-title" className="max-w-4xl text-4xl font-semibold tracking-tight text-[#fff] sm:text-6xl xl:text-7xl">
                Start your next member <em className="font-serif font-normal italic text-[#ffb27f]">in Tallyo.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mx-auto mt-5 max-w-xl text-lg text-[#fff]/85">Set up in a few minutes. Free for small gyms, with 14 days of Pro to try everything.</p>
            </Reveal>
            <Reveal delay={0.3}>
              <Link href={SIGN_UP} className="mt-9 inline-flex items-center gap-2 rounded-2xl bg-[#fff] px-8 py-4 text-lg font-semibold text-[#9a3412] hover:bg-[#fff7ed]">
                Start free
                <ArrowRight aria-hidden className="h-5 w-5" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </MotionRoot>
  );
}

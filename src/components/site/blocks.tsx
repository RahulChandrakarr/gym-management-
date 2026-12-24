// Building blocks shared by the public pages: section headings, page heroes, buttons, photos,
// questions and the closing call to action.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Reveal, ZoomPhoto } from "./motion";
import { PHOTOS, SIGN_UP, type PhotoKey } from "./site-data";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1760px] px-4 sm:px-8 lg:px-12 2xl:px-16 ${className}`}>{children}</div>;
}

/** The small label above a heading: a pill with an orange dot. */
export function Eyebrow({ children, onDark = false }: { children: ReactNode; onDark?: boolean }) {
  return (
    <p
      className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] ${
        onDark ? "border-[#fff]/20 bg-[#fff]/10 text-[#fff] backdrop-blur" : "border-[var(--line-2)] bg-[var(--surface)] text-[var(--accent-ink)]"
      }`}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#f26b1d]" />
      {children}
    </p>
  );
}

export function SectionHead({ eyebrow, id, title, text, center = false }: { eyebrow?: string; id: string; title: ReactNode; text?: ReactNode; center?: boolean }) {
  return (
    <div className={`flex flex-col gap-4 ${center ? "mx-auto max-w-3xl items-center text-center" : "max-w-3xl"}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={id} className="text-[clamp(2rem,3.4vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-balance">
        {title}
      </h2>
      {text && <p className="max-w-2xl text-lg leading-relaxed text-[var(--muted)] text-pretty">{text}</p>}
    </div>
  );
}

/** An accent word in a heading: italic serif emphasis, in the accent colour. */
export function Em({ children }: { children: ReactNode }) {
  return <em className="font-serif font-normal italic tracking-normal text-[var(--accent-ink)]">{children}</em>;
}

/**
 * The top of an inner page. With a photo it is a full-width image with white text; without one,
 * a soft grid with an orange glow.
 */
export function PageHero({ eyebrow, title, text, photo, children }: { eyebrow: string; title: ReactNode; text: ReactNode; photo?: PhotoKey; children?: ReactNode }) {
  if (photo) {
    return (
      <section className="relative isolate overflow-hidden">
        <ZoomPhoto name={photo} className="absolute inset-0 -z-10" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/65 to-black/30" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-[var(--bg)] to-transparent" />
        <Container className="flex min-h-[62svh] flex-col justify-center gap-6 py-24">
          <Reveal y={12}>
            <Eyebrow onDark>{eyebrow}</Eyebrow>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="max-w-4xl text-[clamp(2.5rem,5vw,5rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#fff] text-balance [&_em]:text-[#ff9a5c]">{title}</h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="max-w-2xl text-lg text-[#fff]/80 sm:text-xl text-pretty">{text}</p>
          </Reveal>
          {children && (
            <Reveal delay={0.3} className="flex flex-wrap gap-3">
              {children}
            </Reveal>
          )}
        </Container>
      </section>
    );
  }
  return (
    <section className="relative isolate overflow-hidden border-b border-[var(--line)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [background-image:linear-gradient(var(--tint-2)_1px,transparent_1px),linear-gradient(90deg,var(--tint-2)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_70%)]"
      />
      <div aria-hidden className="pointer-events-none absolute -top-48 left-1/2 -z-10 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-[#f26b1d]/15 blur-3xl" />
      <Container className="flex flex-col items-center gap-6 py-20 text-center sm:py-28">
        <Reveal y={12}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="mx-auto max-w-4xl text-[clamp(2.5rem,5vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-balance">{title}</h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mx-auto max-w-2xl text-lg text-[var(--muted)] sm:text-xl text-pretty">{text}</p>
        </Reveal>
        {children && (
          <Reveal delay={0.3} className="flex flex-wrap justify-center gap-3">
            {children}
          </Reveal>
        )}
      </Container>
    </section>
  );
}

const BUTTON = "inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-semibold transition-[transform,background-color,box-shadow] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f26b1d]";

export function PrimaryLink({ href = SIGN_UP, children = "Start free" }: { href?: string; children?: ReactNode }) {
  return (
    <Link href={href} className={`${BUTTON} group bg-[#f26b1d] text-[#121418] shadow-lg shadow-[#f26b1d]/25 hover:bg-[#ff7d33] hover:shadow-xl hover:shadow-[#f26b1d]/30`}>
      {children}
      <ArrowRight aria-hidden className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" />
    </Link>
  );
}

export function SecondaryLink({ href, children, onDark = false }: { href: string; children: ReactNode; onDark?: boolean }) {
  return (
    <Link
      href={href}
      className={`${BUTTON} border ${onDark ? "border-[#fff]/25 bg-[#fff]/10 text-[#fff] backdrop-blur hover:bg-[#fff]/20" : "border-[var(--line-2)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--tint)]"}`}
    >
      {children}
    </Link>
  );
}

export function Photo({ name, className = "", sizes = "(min-width: 1024px) 50vw, 100vw", eager = false }: { name: PhotoKey; className?: string; sizes?: string; eager?: boolean }) {
  const p = PHOTOS[name];
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-[var(--surface-2)] ${className}`}>
      <Image src={p.src} alt={p.alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" />
    </div>
  );
}

export function FinalCta({ title = "Run your gym from one screen.", text = "Set up in a few minutes. Free for small gyms, with 14 days of Pro to try everything.", photo = "nightGym" }: { title?: ReactNode; text?: string; photo?: PhotoKey }) {
  return (
    <section aria-labelledby="cta-title" className="px-4 py-20 sm:px-8 lg:px-12 2xl:px-16">
      <div className="relative isolate mx-auto max-w-[1760px] overflow-hidden rounded-[2.5rem]">
        <ZoomPhoto name={photo} className="absolute inset-0 -z-10" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-[#c2410c]/90 via-black/70 to-black/85" />
        <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[#f26b1d]/40 blur-3xl" />
        <div className="flex flex-col items-center px-6 py-20 text-center sm:py-28">
          <Reveal>
            <h2 id="cta-title" className="max-w-4xl text-[clamp(2.25rem,4.6vw,4.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#fff] text-balance [&_em]:text-[#ffb27f]">
              {title}
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-5 max-w-xl text-lg text-[#fff]/85">{text}</p>
          </Reveal>
          <Reveal delay={0.3} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href={SIGN_UP} className={`${BUTTON} group bg-[#fff] px-8 py-4 text-lg text-[#9a3412] hover:bg-[#fff7ed]`}>
              Start free
              <ArrowRight aria-hidden className="h-5 w-5 transition-transform motion-safe:group-hover:translate-x-0.5" />
            </Link>
            <SecondaryLink href="/contact" onDark>
              Talk to us
            </SecondaryLink>
          </Reveal>
          <p className="mt-6 text-sm text-[#fff]/70">No card needed · Free for up to 50 members</p>
        </div>
      </div>
    </section>
  );
}

export function Faq({ items, id = "faq-title", title = "Questions, answered." }: { items: { q: string; a: string }[]; id?: string; title?: string }) {
  return (
    <section aria-labelledby={id} className="py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <SectionHead eyebrow="Questions" id={id} title={title} text="Something else on your mind? Message us on WhatsApp and a person will reply, usually within a few hours." />
          <div>
            <SecondaryLink href="/help">Visit the help centre</SecondaryLink>
          </div>
        </div>
        <div className="border-t border-[var(--line-2)]">
          {items.map((f, i) => (
            <details key={f.q} className="faq group border-b border-[var(--line-2)]">
              <summary className="flex cursor-pointer list-none items-center gap-5 py-6 text-lg font-semibold transition-colors hover:text-[var(--accent-ink)] sm:text-xl [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="w-7 shrink-0 text-sm font-medium tabular-nums text-[var(--muted)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1">{f.q}</span>
                <span aria-hidden className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line-2)] transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:border-[#f26b1d] group-open:bg-[#f26b1d] group-open:text-[#121418]">
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <p className="pb-6 pl-12 pr-14 text-[var(--muted)] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

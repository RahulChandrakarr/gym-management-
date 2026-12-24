import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Smartphone } from "lucide-react";
import { Logo } from "./site-header";
import { FOOTER, LEGAL, SIGN_UP } from "./site-data";

// Placeholder contact details: replace with the real ones before launch.
export const CONTACT = { email: "hello@tallyo.example", whatsapp: "+91 00000 00000", city: "Pune, India" };

const WRAP = "mx-auto w-full max-w-[1760px] px-4 sm:px-8 lg:px-12 2xl:px-16";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--surface)]">
      {/* Call to action row */}
      <div className="border-b border-[var(--line)]">
        <div className={`${WRAP} flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between`}>
          <div>
            <p className="text-2xl font-semibold tracking-tight sm:text-3xl">Ready when your gym is.</p>
            <p className="mt-1 text-[var(--muted)]">Free for up to 50 members. Set up in a few minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={SIGN_UP} className="group inline-flex items-center gap-2 rounded-2xl bg-[#f26b1d] px-6 py-3.5 font-semibold text-[#121418] hover:bg-[#ff7d33]">
              Start free
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" />
            </Link>
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-2xl border border-[var(--line-2)] px-6 py-3.5 font-semibold text-[var(--ink)] hover:bg-[var(--tint)]">
              Talk to us
            </Link>
          </div>
        </div>
      </div>

      <div className={`${WRAP} grid gap-12 py-16 lg:grid-cols-[1.2fr_2fr]`}>
        <div className="flex flex-col gap-5">
          <Logo />
          <p className="max-w-sm text-[var(--muted)]">Members, fees, attendance and WhatsApp follow-ups for gyms in India, in one simple app.</p>
          <ul className="flex flex-col gap-2.5 text-sm text-[var(--ink-2)]">
            <li className="flex items-center gap-2.5">
              <Mail aria-hidden className="h-4 w-4 text-[var(--accent-ink)]" />
              {CONTACT.email}
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle aria-hidden className="h-4 w-4 text-[var(--accent-ink)]" />
              WhatsApp {CONTACT.whatsapp}
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin aria-hidden className="h-4 w-4 text-[var(--accent-ink)]" />
              {CONTACT.city}
            </li>
          </ul>
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--line-2)] px-3 py-1.5 text-xs text-[var(--muted)]">
            <span aria-hidden className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--good)] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--good)]" />
            </span>
            Open to new gyms
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {FOOTER.map((g) => (
            <div key={g.label}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">{g.label}</h2>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm">
                {g.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="text-[var(--ink-2)] transition-colors hover:text-[var(--accent-ink)]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-[var(--line)]">
        <div className={`${WRAP} flex flex-col gap-3 py-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between`}>
          <p className="flex items-center gap-2">
            <Smartphone aria-hidden className="h-4 w-4" />
            Works in any phone browser. Android and iPhone apps are on the way.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li>© 2026 Tallyo · Made in India</li>
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-[var(--ink)]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Oversized wordmark, decorative */}
      <p aria-hidden className="pointer-events-none select-none px-4 text-center text-[clamp(5rem,22vw,22rem)] font-bold leading-[0.75] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_var(--line-2)]">
        Tallyo
      </p>
    </footer>
  );
}

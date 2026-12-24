import Link from "next/link";
import type { ReactNode } from "react";
import { FileText, Image as ImageIcon, MessageCircle, ShieldCheck } from "lucide-react";
import { Container } from "./blocks";

const RELATED = [
  { href: "/terms", label: "Terms of use", Icon: FileText },
  { href: "/privacy", label: "Privacy policy", Icon: ShieldCheck },
  { href: "/credits", label: "Photo credits", Icon: ImageIcon },
  { href: "/contact", label: "Contact us", Icon: MessageCircle },
];

/** Long-form text pages (terms, privacy): readable text column beside a sticky side panel. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <Container className="grid gap-10 py-16 lg:grid-cols-[minmax(260px,340px)_1fr] lg:gap-16 xl:gap-24">
      <aside aria-label="Related pages" className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-[2rem] border border-[var(--line)] bg-[var(--sidebar)] p-6">
          <p className="text-sm font-semibold text-[var(--muted)]">Related pages</p>
          <ul className="mt-4 flex flex-col gap-1">
            {RELATED.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-medium text-[var(--ink-2)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)]">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f26b1d]/12 text-[var(--accent-ink)]">
                    <Icon aria-hidden className="h-4 w-4" />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-[var(--line)] pt-5 text-sm text-[var(--muted)]">Questions about this page? Write to us and a person will reply.</p>
        </div>
      </aside>
      <div className="max-w-3xl text-lg leading-relaxed text-[var(--ink-2)] [&_h2]:mt-12 [&_h2]:border-t [&_h2]:border-[var(--line)] [&_h2]:pt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-[var(--ink)] [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:font-medium [&_a]:text-[var(--accent-ink)] [&_a]:underline">
        {children}
      </div>
    </Container>
  );
}

/** A clear notice that a page holds placeholder text to be replaced before launch. */
export function DraftNote({ children }: { children: ReactNode }) {
  return <p className="!mt-0 rounded-2xl border border-[var(--warn)]/40 bg-[var(--warn)]/10 p-4 text-base text-[var(--ink)]">{children}</p>;
}

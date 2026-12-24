"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Dumbbell, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { MENUS, type MenuGroup } from "./site-data";

export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 text-xl font-bold tracking-tight text-[var(--ink)]"
    >
      <span
        aria-hidden
        className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff8a4c] to-[#e2560f] text-[#121418] shadow-lg shadow-[#f26b1d]/30"
      >
        <Dumbbell className="h-4.5 w-4.5" strokeWidth={2.5} />
      </span>
      Tallyo
    </Link>
  );
}

/** One dropdown in the desktop bar: opens on click or hover, closes on Escape, outside click or leaving. */
function Dropdown({
  group,
  open,
  setOpen,
}: {
  group: MenuGroup;
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const id = `menu-${group.label.toLowerCase()}`;
  const wide = group.links.length > 4;
  return (
    <li
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink)] aria-expanded:text-[var(--ink)]"
      >
        {group.label}
        <ChevronDown
          aria-hidden
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div
          id={id}
          className="absolute left-1/2 top-full z-40 -translate-x-1/2 pt-2"
        >
          <div
            className={`rounded-2xl border border-[var(--line-2)] bg-[var(--surface)] p-3 shadow-2xl shadow-black/20 ${wide ? "w-[640px]" : "w-80"}`}
          >
            <ul className={`grid gap-1 ${wide ? "grid-cols-2" : ""}`}>
              {group.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-2.5 hover:bg-[var(--tint)]"
                  >
                    <span className="block text-sm font-semibold text-[var(--ink)]">
                      {l.label}
                    </span>
                    {l.text && (
                      <span className="mt-0.5 block text-xs text-[var(--muted)]">
                        {l.text}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {group.more && (
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--line)] px-3 pt-3 text-sm">
                {group.more.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="font-medium text-[var(--accent-ink)] hover:underline"
                    >
                      {l.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

export function SiteHeader({
  signIn,
  signUp,
}: {
  signIn: string;
  signUp: string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const bar = useRef<HTMLElement>(null);

  // Links close menus themselves; Escape and a click outside the bar close them too.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setDrawer(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (bar.current && !bar.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);
  // No page scrolling behind the open phone menu.
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  return (
    <>
      <header
        ref={bar}
        className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--bg)]/85 backdrop-blur"
      >
        <nav
          aria-label="Site"
          className="mx-auto flex h-16 w-full max-w-[1760px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12 2xl:px-16"
        >
          <Logo />
          <ul className="hidden items-center lg:flex">
            {MENUS.map((g) => (
              <Dropdown
                key={g.label}
                group={g}
                open={open === g.label}
                setOpen={(v) => setOpen(v ? g.label : null)}
              />
            ))}
            <li>
              <Link
                href="/pricing"
                className="rounded-lg px-3 py-2 text-sm font-medium text-[var(--ink-2)] hover:text-[var(--ink)]"
              >
                Pricing
              </Link>
            </li>
          </ul>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href={signIn}
              className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-[var(--ink-2)] hover:text-[var(--ink)] sm:inline-block"
            >
              Sign in
            </Link>
            <Link
              href={signUp}
              className="rounded-xl bg-[#f26b1d] px-4 py-2 text-sm font-semibold text-[#121418] hover:bg-[#ff7d33]"
            >
              Start free
            </Link>
            <button
              type="button"
              aria-expanded={drawer}
              aria-controls="site-menu"
              aria-label={drawer ? "Close menu" : "Open menu"}
              onClick={() => setDrawer((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line-2)] bg-[var(--tint)] text-[var(--ink)] lg:hidden"
            >
              {drawer ? (
                <X aria-hidden className="h-5 w-5" />
              ) : (
                <Menu aria-hidden className="h-5 w-5" />
              )}
            </button>
          </div>
        </nav>
      </header>
      {/* Outside the header: its backdrop blur would make a fixed child size to the header. */}
      {drawer && (
        <div
          id="site-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-30 overflow-y-auto border-t border-[var(--line)] bg-[var(--bg)] px-4 pb-10 pt-2 lg:hidden"
        >
          {MENUS.map((g) => (
            <details
              key={g.label}
              className="group border-b border-[var(--line)]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-base font-semibold text-[var(--ink)] [&::-webkit-details-marker]:hidden">
                {g.label}
                <ChevronDown
                  aria-hidden
                  className="h-5 w-5 text-[var(--muted)] transition-transform group-open:rotate-180"
                />
              </summary>
              <ul className="grid gap-1 pb-3 sm:grid-cols-2">
                {[...g.links, ...(g.more ?? [])].map((l) => (
                  <li key={l.href + l.label}>
                    <Link
                      href={l.href}
                      onClick={() => setDrawer(false)}
                      className="block rounded-xl px-3 py-2.5 hover:bg-[var(--tint)]"
                    >
                      <span className="block text-sm font-medium text-[var(--ink)]">
                        {l.label}
                      </span>
                      {l.text && (
                        <span className="block text-xs text-[var(--muted)]">
                          {l.text}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <Link
            href="/pricing"
            onClick={() => setDrawer(false)}
            className="block border-b border-[var(--line)] py-4 text-base font-semibold text-[var(--ink)]"
          >
            Pricing
          </Link>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Link
              href={signIn}
              className="rounded-xl border border-[var(--line-2)] px-4 py-3 text-center font-semibold text-[var(--ink)]"
            >
              Sign in
            </Link>
            <Link
              href={signUp}
              className="rounded-xl bg-[#f26b1d] px-4 py-3 text-center font-semibold text-[#121418]"
            >
              Start free
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

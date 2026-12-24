"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { Icon, MORE, navFor, type Role } from "./nav-items";

type IsActive = (href: string) => boolean;
const NONE: IsActive = () => false;

function useActive(): IsActive {
  const pathname = usePathname();
  return (href) => pathname === href || pathname.startsWith(`${href}/`);
}

// The current URL is request data, so the highlighted links render inside Suspense.
// Until then the same links show without a highlight.
export function SidebarLinks({
  role,
  locked = [],
}: {
  role: Role | null;
  locked?: string[];
}) {
  return (
    <Suspense
      fallback={<SidebarList role={role} locked={locked} isActive={NONE} />}
    >
      <ActiveSidebar role={role} locked={locked} />
    </Suspense>
  );
}

function ActiveSidebar({
  role,
  locked,
}: {
  role: Role | null;
  locked: string[];
}) {
  return <SidebarList role={role} locked={locked} isActive={useActive()} />;
}

function SidebarList({
  role,
  locked,
  isActive,
}: {
  role: Role | null;
  locked: string[];
  isActive: IsActive;
}) {
  return (
    <ul className="flex flex-col gap-1">
      {navFor(role).map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--ink)] aria-[current=page]:bg-[#f26b1d] aria-[current=page]:text-white aria-[current=page]:shadow-lg aria-[current=page]:shadow-[#f26b1d]/20"
          >
            <Icon d={item.icon} />
            {item.label}
            {locked.includes(item.href) && <ProBadge />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProBadge() {
  return (
    <span className="ml-auto rounded-md border border-[#f26b1d]/40 px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-ink)]">
      Pro<span className="sr-only"> plan needed</span>
    </span>
  );
}

export function BottomTabs({ role }: { role: Role | null }) {
  return (
    <Suspense fallback={<TabList role={role} isActive={NONE} />}>
      <ActiveTabs role={role} />
    </Suspense>
  );
}

function ActiveTabs({ role }: { role: Role | null }) {
  return <TabList role={role} isActive={useActive()} />;
}

function TabList({
  role,
  isActive,
}: {
  role: Role | null;
  isActive: IsActive;
}) {
  const tabs = navFor(role).filter((n) => n.tab);
  const onMore = !tabs.some((t) => isActive(t.href));
  const items = [...tabs, MORE];
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--line)] bg-[var(--sidebar)] pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
    >
      <ul className="flex">
        {items.map((item) => (
          <li key={item.href} className="flex-1">
            <Link
              href={item.href}
              aria-current={
                (item === MORE ? onMore : isActive(item.href))
                  ? "page"
                  : undefined
              }
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium text-[var(--muted)] aria-[current=page]:text-[var(--accent-ink)]"
            >
              <Icon d={item.icon} />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

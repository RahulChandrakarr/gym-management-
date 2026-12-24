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
export function SidebarLinks({ role }: { role: Role | null }) {
  return (
    <Suspense fallback={<SidebarList role={role} isActive={NONE} />}>
      <ActiveSidebar role={role} />
    </Suspense>
  );
}

function ActiveSidebar({ role }: { role: Role | null }) {
  return <SidebarList role={role} isActive={useActive()} />;
}

function SidebarList({ role, isActive }: { role: Role | null; isActive: IsActive }) {
  return (
    <ul className="flex flex-col gap-1">
      {navFor(role).map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#9aa1ac] hover:bg-white/5 hover:text-white aria-[current=page]:bg-[#f26b1d] aria-[current=page]:text-white aria-[current=page]:shadow-lg aria-[current=page]:shadow-[#f26b1d]/20"
          >
            <Icon d={item.icon} />
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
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

function TabList({ role, isActive }: { role: Role | null; isActive: IsActive }) {
  const tabs = navFor(role).filter((n) => n.tab);
  const onMore = !tabs.some((t) => isActive(t.href));
  const items = [...tabs, MORE];
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-white/[0.06] bg-[#16181d] pb-[env(safe-area-inset-bottom)] md:hidden print:hidden">
      <ul className="flex">
        {items.map((item) => (
          <li key={item.href} className="flex-1">
            <Link
              href={item.href}
              aria-current={(item === MORE ? onMore : isActive(item.href)) ? "page" : undefined}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium text-[#9aa1ac] aria-[current=page]:text-[#ff8a4c]"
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

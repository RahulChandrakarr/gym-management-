"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, IndianRupee, LayoutDashboard, type LucideIcon } from "lucide-react";

// Sections of the admin area. Entries are added as each section is built.
export const ADMIN_NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/gyms", label: "Gyms", icon: Building2 },
  { href: "/admin/payments", label: "Payments", icon: IndianRupee },
];


function useIsActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
}

/** Desktop sidebar links. */
export function AdminSidebar() {
  const isActive = useIsActive();
  return (
    <ul className="flex flex-col gap-1">
      {ADMIN_NAV.map(({ href, label, icon: I }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--ink)] aria-[current=page]:bg-[#f26b1d] aria-[current=page]:text-white"
          >
            <I aria-hidden className="h-4.5 w-4.5" />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Phone: a row of tabs under the header that scrolls sideways when it does not fit. */
export function AdminTabs() {
  const isActive = useIsActive();
  return (
    <ul className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none]">
      {ADMIN_NAV.map(({ href, label, icon: I }) => (
        <li key={href} className="shrink-0">
          <Link
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="flex items-center gap-1.5 rounded-full border border-[var(--line-2)] px-3 py-1.5 text-sm font-medium text-[var(--ink-2)] aria-[current=page]:border-transparent aria-[current=page]:bg-[#f26b1d] aria-[current=page]:text-white"
          >
            <I aria-hidden className="h-4 w-4" />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

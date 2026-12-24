// Shared by the client navigation and server pages (no client directive here).
// Only pages that exist are listed; the loop adds entries as features land.
// tab: shown in the phone bottom bar; everything else is under More.
import type { FeatureKey } from "@/lib/features";

export type Role = "OWNER" | "STAFF" | "TRAINER";
// feature: the plan feature the page needs; links the gym's plan lacks show a lock.
type NavItem = {
  href: string;
  label: string;
  icon: string;
  tab?: boolean;
  roles?: Role[];
  feature?: FeatureKey;
};

// roles: who sees the link (everyone when left out). Pages and actions check again on the server.
export const NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "M3 12l9-9 9 9M5 10v10h14V10",
    tab: true,
  },
  {
    href: "/attendance",
    label: "Attendance",
    icon: "M4 5h16v14H4zM4 9h16M9 13l2 2 4-4",
    tab: true,
  },
  {
    href: "/follow-ups",
    label: "Follow-ups",
    icon: "M12 8v4l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    roles: ["OWNER", "STAFF"],
    feature: "followups",
  },
  {
    href: "/leads",
    label: "Leads",
    icon: "M3 5h18l-7 8v6l-4 2v-8z",
    roles: ["OWNER", "STAFF"],
    feature: "leads",
  },
  {
    href: "/members",
    label: "Members",
    icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0",
    tab: true,
  },
  {
    href: "/payments",
    label: "Payments",
    icon: "M3 7h18v10H3zM3 11h18M7 15h3",
    tab: true,
    roles: ["OWNER", "STAFF"],
  },
  {
    href: "/expenses",
    label: "Expenses",
    icon: "M12 3v18M17 7H9.5a3 3 0 000 6h5a3 3 0 010 6H6",
    roles: ["OWNER", "STAFF"],
    feature: "expenses",
  },
  {
    href: "/reports",
    label: "Reports",
    icon: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    roles: ["OWNER", "STAFF"],
    feature: "reports",
  },
  { href: "/plans", label: "Plans", icon: "M4 7h16M4 12h16M4 17h10" },
  {
    href: "/trainers",
    label: "Trainers",
    icon: "M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12",
  },
  {
    href: "/team",
    label: "Team",
    icon: "M9 11a3 3 0 100-6 3 3 0 000 6zM17 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M14 14.5a6 6 0 017 5.5",
    roles: ["OWNER"],
    feature: "team",
  },
  {
    href: "/plan",
    label: "Plan",
    icon: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
    roles: ["OWNER"],
  },
];

/** Hrefs of links whose feature the gym's plan does not include. */
export function lockedHrefs(features: readonly string[]): string[] {
  return NAV.filter((n) => n.feature && !features.includes(n.feature)).map(
    (n) => n.href,
  );
}

/** Links for a role. Before the role is known (null), only links everyone has. */
export function navFor(role: Role | null): NavItem[] {
  return NAV.filter(
    (n) => !n.roles || (role !== null && n.roles.includes(role)),
  );
}

export const MORE = {
  href: "/more",
  label: "More",
  icon: "M5 12h.01M12 12h.01M19 12h.01",
};

export function Icon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

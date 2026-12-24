import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui";
import { findGymContext } from "@/lib/gym";
import { getGymPlan } from "@/lib/plan";
import { Icon, lockedHrefs, navFor } from "../nav-items";
import { ProBadge } from "../nav-links";

export const metadata: Metadata = { title: "More · Tallyo" };

// Phone-sized menu for the sections that don't fit in the bottom bar.
export default function MorePage() {
  return (
    <div className="mx-auto w-full max-w-md p-4 sm:p-6">
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">More</h1>
      <Suspense fallback={<PageSkeleton />}>
        <MoreLinks />
      </Suspense>
    </div>
  );
}

async function MoreLinks() {
  const ctx = await findGymContext();
  const locked = ctx
    ? lockedHrefs((await getGymPlan(ctx.gym.id)).features)
    : [];
  const items = [
    ...navFor(ctx?.role ?? null).filter((n) => !n.tab),
    {
      href: "/account",
      label: "Account",
      icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM6 20a6 6 0 0112 0",
    },
  ];
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="flex min-h-12 items-center gap-3 px-4 py-3 font-medium text-slate-800 hover:bg-slate-50"
          >
            <span className="text-slate-500">
              <Icon d={item.icon} />
            </span>
            {item.label}
            {locked.includes(item.href) && <ProBadge />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

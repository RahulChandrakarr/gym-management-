import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { findGymContext } from "@/lib/gym";
import { GymSwitcher } from "./gym-switcher";
import { BottomTabs, SidebarLinks } from "./nav-links";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 bg-slate-50">
      {/* The column keeps the sidebar colour all the way down on long pages. */}
      <div className="hidden w-60 shrink-0 border-r border-white/[0.06] bg-[#16181d] md:block print:!hidden">
      <aside className="sticky top-0 flex h-dvh flex-col px-3 py-4">
        <Link href="/dashboard" className="flex items-center gap-2 px-3 text-xl font-bold tracking-tight text-white">
          <span aria-hidden className="inline-block h-6 w-6 rounded-lg bg-[#f26b1d]" />
          Tallyo
        </Link>
        <div className="mt-4 px-3">
          <Suspense fallback={<div className="h-8 rounded bg-white/5" />}>
            <CurrentGym dark />
          </Suspense>
        </div>
        <nav aria-label="Main" className="mt-6 flex-1">
          <Suspense fallback={<SidebarLinks role={null} />}>
            <RoleSidebar />
          </Suspense>
        </nav>
        <Link href="/account" className="rounded-lg px-3 py-2 text-sm font-medium text-[#9aa1ac] hover:bg-white/5 hover:text-white">
          Account
        </Link>
      </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 print:hidden items-center gap-3 border-b border-white/[0.06] bg-[#16181d]/95 px-4 backdrop-blur md:hidden">
          <Link href="/dashboard" className="flex items-center gap-1.5 text-lg font-bold tracking-tight text-white">
            <span aria-hidden className="inline-block h-5 w-5 rounded-md bg-[#f26b1d]" />
            Tallyo
          </Link>
          <Suspense fallback={null}>
            <CurrentGym dark />
          </Suspense>
        </header>
        <main className="flex flex-1 flex-col pb-20 md:pb-0 print:pb-0">{children}</main>
      </div>
      <Suspense fallback={<BottomTabs role={null} />}>
        <RoleTabs />
      </Suspense>
    </div>
  );
}

async function CurrentGym({ dark }: { dark?: boolean }) {
  const ctx = await findGymContext();
  if (!ctx) return null;
  return (
    <div className={dark ? "flex min-w-0 flex-col gap-1" : "flex min-w-0 items-center gap-2"}>
      {ctx.gyms.length > 1 ? (
        <GymSwitcher gyms={ctx.gyms} currentId={ctx.gym.id} />
      ) : (
        <span className={`truncate text-sm font-medium ${dark ? "text-white" : "text-slate-600"}`}>{ctx.gym.name}</span>
      )}
      {ctx.role === "OWNER" && (
        <Link href="/gyms/new" className={`text-xs ${dark ? "hidden text-slate-400 hover:text-white md:inline" : "hidden"}`}>
          + Add gym
        </Link>
      )}
    </div>
  );
}

// Links depend on the role in the selected gym, which is request data.
async function RoleSidebar() {
  const ctx = await findGymContext();
  return <SidebarLinks role={ctx?.role ?? null} />;
}

async function RoleTabs() {
  const ctx = await findGymContext();
  return <BottomTabs role={ctx?.role ?? null} />;
}

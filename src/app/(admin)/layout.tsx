import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { AdminSidebar, AdminTabs } from "./admin-nav";
import { ThemeToggle } from "@/components/theme-toggle";

// The admin area: its own sidebar on desktop and a tab row on phones. Each page checks
// that the signed-in user is a platform admin (requireAdmin) and shows a 404 otherwise.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 bg-slate-50">
      <div className="hidden w-60 shrink-0 border-r border-[var(--line)] bg-[var(--sidebar)] md:block">
        <aside className="sticky top-0 flex h-dvh flex-col px-3 py-4">
          <Logo />
          <nav aria-label="Admin" className="mt-6 flex-1">
            <Suspense fallback={null}>
              <AdminSidebar />
            </Suspense>
          </nav>
          <div className="flex flex-col gap-1 border-t border-[var(--line)] pt-3 text-sm">
            <Link href="/dashboard" className="rounded-lg px-3 py-2 font-medium text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--ink)]">
              My gym
            </Link>
            <div className="flex items-center justify-between gap-2">
              <Link href="/account" className="flex-1 rounded-lg px-3 py-2 font-medium text-[var(--muted)] hover:bg-[var(--tint)] hover:text-[var(--ink)]">
                Account
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-[var(--line)] bg-[var(--sidebar)]/95 backdrop-blur md:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Logo />
            <div className="flex items-center gap-3">
              <Link href="/account" className="text-sm font-medium text-[var(--muted)]">
                Account
              </Link>
              <ThemeToggle />
            </div>
          </div>
          <nav aria-label="Admin">
            <Suspense fallback={null}>
              <AdminTabs />
            </Suspense>
          </nav>
        </header>
        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <Link href="/admin" className="flex items-center gap-2 px-1 text-lg font-bold tracking-tight text-[var(--ink)] md:px-3 md:text-xl">
      <span aria-hidden className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#f26b1d] text-[#121418]">
        <ShieldCheck className="h-4 w-4" />
      </span>
      Tallyo
      <span className="rounded-md bg-[var(--tint-2)] px-1.5 py-0.5 text-xs font-semibold text-[var(--ink-2)]">Admin</span>
    </Link>
  );
}

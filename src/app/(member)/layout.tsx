import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

// A simple shell for gym members: no staff navigation.
export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Link href="/me" className="flex items-center gap-1.5 text-lg font-bold tracking-tight text-slate-900">
            <span aria-hidden className="inline-block h-5 w-5 rounded-md bg-[#f26b1d]" />
            Tallyo
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/account" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Account
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col p-4 sm:p-6">{children}</main>
    </div>
  );
}

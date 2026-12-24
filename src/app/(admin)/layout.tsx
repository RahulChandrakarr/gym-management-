import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/admin" className="flex items-center gap-1.5 text-lg font-bold tracking-tight text-slate-900">
            <span aria-hidden className="inline-block h-5 w-5 rounded-md bg-[#f26b1d]" />
            Tallyo <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="font-medium text-slate-600 hover:text-slate-900">
              My gym
            </Link>
            <Link href="/account" className="font-medium text-slate-600 hover:text-slate-900">
              Account
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-4 sm:p-6">{children}</main>
    </div>
  );
}

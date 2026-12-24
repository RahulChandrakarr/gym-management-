import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";

export const metadata: Metadata = { title: "Ask your gym owner · Tallyo" };

/** For staff and trainers whose gym plan no longer includes team accounts. */
export default function TeamLockedPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <Lock aria-hidden className="h-6 w-6" />
      </span>
      <h1 className="text-xl font-semibold text-slate-900">
        Your gym&apos;s plan doesn&apos;t include staff accounts
      </h1>
      <p className="text-sm text-slate-500">
        Staff and trainer sign-in is part of the Pro plan. Ask the gym owner to
        upgrade, and you can sign in again straight away. Nothing you entered
        has been lost.
      </p>
      <Link
        href="/account"
        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
      >
        Your account
      </Link>
    </main>
  );
}

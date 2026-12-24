import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEV_AUTH, DEV_USERS } from "@/lib/auth/dev";
import { devSignIn } from "./actions";

export const metadata: Metadata = { title: "Test sign-in · Tallyo" };

export default function DevLoginPage() {
  if (!DEV_AUTH) notFound();
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Test sign-in</h1>
        <p className="text-sm text-slate-500">Development only. Pick an account to sign in as.</p>
      </div>
      <ul className="flex flex-col gap-2">
        {DEV_USERS.map((u) => (
          <li key={u.id}>
            <form action={devSignIn.bind(null, u.id)}>
              <button className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-emerald-500">
                <span>
                  <span className="block font-medium text-slate-900">{u.name}</span>
                  <span className="block text-sm text-slate-500">{u.email}</span>
                </span>
                <span className="text-xs font-medium text-emerald-700">{u.label}</span>
              </button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}

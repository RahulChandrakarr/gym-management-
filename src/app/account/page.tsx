import type { Metadata } from "next";
import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/gym";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = { title: "Account · Tallyo" };

async function CurrentUser() {
  const user = await getCurrentUser();
  return (
    <>
      <p className="text-slate-700">
        Signed in as <span className="font-medium text-slate-900">{user.name}</span> ({user.email})
      </p>
      <form action={signOut}>
        <button className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Sign out
        </button>
      </form>
    </>
  );
}

export default function AccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold text-slate-900">Your account</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <CurrentUser />
      </Suspense>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <div>
          <p className="font-medium text-slate-900">Day or night</p>
          <p className="text-sm text-slate-600">Follows your phone until you choose.</p>
        </div>
        <ThemeToggle />
      </div>
    </main>
  );
}

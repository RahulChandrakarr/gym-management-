import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SIGN_IN, SIGN_UP } from "@/components/site/site-data";

// The public website: home, features, solutions, pricing and the other marketing pages.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col overflow-x-clip bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader signIn={SIGN_IN} signUp={SIGN_UP} />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </div>
  );
}

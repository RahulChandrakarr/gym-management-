import type { ReactNode } from "react";

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-700 ring-green-600/20",
  INACTIVE: "bg-slate-100 text-slate-600 ring-slate-500/20",
  EXPIRED: "bg-red-50 text-red-700 ring-red-600/20",
};

const STATUS_LABEL: Record<string, string> = { ACTIVE: "Active", INACTIVE: "Inactive", EXPIRED: "Expired" };

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLE[status] ?? STATUS_STYLE.INACTIVE}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
  const dims = size === "lg" ? "h-16 w-16 text-xl" : "h-10 w-10 text-sm";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-800 ${dims}`}>
      {initials || "?"}
    </span>
  );
}

export function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right text-slate-900">{children ?? "—"}</dd>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-3" aria-label="Loading">
      <div className="h-8 w-48 rounded bg-slate-200" />
      <div className="h-10 rounded bg-slate-200" />
      <div className="h-16 rounded bg-slate-200" />
      <div className="h-16 rounded bg-slate-200" />
    </div>
  );
}

export function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100);
}

/** Shown when the signed-in role may not open a page. */
export function NoAccess({ what }: { what: string }) {
  return (
    <div role="alert" className="mx-auto mt-8 max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center">
      <h1 className="text-lg font-semibold text-slate-900">No access</h1>
      <p className="mt-1 text-sm text-slate-500">Your role can&apos;t open {what}. Ask the gym owner if you need it.</p>
    </div>
  );
}

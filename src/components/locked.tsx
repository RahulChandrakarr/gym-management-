import Link from "next/link";
import { Lock, PowerOff } from "lucide-react";
import { FEATURES, type FeatureKey } from "@/lib/features";

/** Shown instead of a page when the gym's plan does not include the feature, or it is switched off for everyone. */
export function Locked({
  feature,
  block,
  isOwner,
}: {
  feature: FeatureKey;
  block: "platform" | "tier";
  isOwner: boolean;
}) {
  const f = FEATURES.find((x) => x.key === feature);
  const label = f?.label ?? feature;
  return (
    <section
      aria-labelledby="locked-title"
      className="mx-auto mt-8 max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center"
    >
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        {block === "platform" ? (
          <PowerOff aria-hidden className="h-6 w-6" />
        ) : (
          <Lock aria-hidden className="h-6 w-6" />
        )}
      </span>
      <h1
        id="locked-title"
        className="mt-4 text-lg font-semibold text-slate-900"
      >
        {block === "platform"
          ? `${label} is turned off for now`
          : `${label} is on the Pro plan`}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        {block === "platform"
          ? "Tallyo has switched this off for every gym for the moment. Your data is safe and comes back when it is switched on."
          : f?.text}
      </p>
      {block === "tier" &&
        (isOwner ? (
          <Link
            href="/plan"
            className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            See plans
          </Link>
        ) : (
          <p className="mt-6 text-sm font-medium text-slate-700">
            Ask the gym owner to upgrade.
          </p>
        ))}
    </section>
  );
}

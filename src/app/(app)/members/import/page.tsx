import { Locked } from "@/components/locked";
import { featureBlock, getGymPlan } from "@/lib/plan";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NoAccess, PageSkeleton } from "@/components/ui";
import { canManageMembers, getGymContext } from "@/lib/gym";
import { ImportFlow } from "./import-flow";

export const metadata: Metadata = { title: "Import members · Tallyo" };

export default function ImportPage() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <Suspense fallback={<PageSkeleton />}>
        <Import />
      </Suspense>
    </div>
  );
}

async function Import() {
  const { gym, role } = await getGymContext();
  if (!canManageMembers(role)) return <NoAccess what="member import" />;
  const block = featureBlock(await getGymPlan(gym.id), "import");
  if (block) return <Locked feature="import" block={block} isOwner={role === "OWNER"} />;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/members" className="text-sm text-slate-500 hover:text-slate-700">
          ← Members
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Import members</h1>
        <p className="text-sm text-slate-500">
          Bring your member list into {gym.name} from Excel or CSV. You see every row before anything is saved, and phones that are already members are skipped.
        </p>
      </div>
      <ImportFlow />
    </div>
  );
}

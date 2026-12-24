import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberClaims } from "../../../(member)/me/member-claims";
import { PendingInvites } from "../../team/pending-invites";
import { GymForm } from "./gym-form";

export const metadata: Metadata = { title: "Set up your gym · Tallyo" };

export default function NewGymPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 p-4 sm:p-6">
      <Suspense fallback={null}>
        <MemberClaims />
        <PendingInvites />
      </Suspense>
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Set up your gym</h1>
        <p className="mb-4 mt-1 text-sm text-slate-500">Own a gym? Create it here. You can add more branches later. Working at a gym? Ask the owner to invite your email.</p>
        <GymForm />
      </div>
    </div>
  );
}

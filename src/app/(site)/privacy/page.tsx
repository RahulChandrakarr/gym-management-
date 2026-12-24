import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";
import { DraftNote, Prose } from "@/components/site/prose";

export const metadata: Metadata = { title: "Privacy · Tallyo" };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" text="What we collect, why, and what you can do about it." />
      <Prose>
        <DraftNote>Draft placeholder text, not legal advice. Have a lawyer review it against India&apos;s Digital Personal Data Protection Act before launch.</DraftNote>
        <h2>What we collect</h2>
        <ul>
          <li>Account details: name and email of owners, staff, trainers and members who sign in.</li>
          <li>Gym records you add: members, plans, payments, attendance and training notes.</li>
          <li>Basic technical data needed to keep the service secure.</li>
        </ul>
        <h2>How we use it</h2>
        <p>Only to run Tallyo for your gym. We do not sell personal data or use it for advertising.</p>
        <h2>Who can see it</h2>
        <p>Each gym&apos;s records are visible only to that gym&apos;s team, by role. Members see only their own page.</p>
        <h2>Your choices</h2>
        <p>You can export or delete your gym&apos;s data. Members can ask their gym, or us, to correct or remove their details.</p>
      </Prose>
    </>
  );
}

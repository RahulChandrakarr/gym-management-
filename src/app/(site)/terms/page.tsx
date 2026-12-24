import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";
import { DraftNote, Prose } from "@/components/site/prose";

export const metadata: Metadata = { title: "Terms · Tallyo" };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms of use" text="The rules for using Tallyo." />
      <Prose>
        <DraftNote>Draft placeholder text, not legal advice. Have a lawyer review and replace it before launch.</DraftNote>
        <h2>Using Tallyo</h2>
        <p>Tallyo is software for running a gym. You may use it for your own gym or gyms, and you are responsible for the people you invite to your account.</p>
        <h2>Your data</h2>
        <p>The member, payment and attendance records you add belong to you. You can export them at any time. We use them only to run the service for you.</p>
        <h2>Plans and payment</h2>
        <ul>
          <li>The Free plan has limits shown on the pricing page.</li>
          <li>Paid plans are billed monthly or yearly in advance.</li>
          <li>If a paid plan ends, your gym moves to Free and no data is deleted.</li>
        </ul>
        <h2>Fair use</h2>
        <p>Do not use Tallyo to send spam, break the law, or try to get into other gyms&apos; data.</p>
        <h2>Changes</h2>
        <p>We may update these terms. We will tell you about important changes before they apply.</p>
      </Prose>
    </>
  );
}

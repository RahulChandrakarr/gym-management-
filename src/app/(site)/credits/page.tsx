import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";
import { Prose } from "@/components/site/prose";
import { PHOTOS } from "@/components/site/site-data";

export const metadata: Metadata = { title: "Photo credits · Tallyo" };

export default function CreditsPage() {
  return (
    <>
      <PageHero eyebrow="Credits" title="Photo credits" text="Photos on this site are from Unsplash, free to use under the Unsplash License. Thank you to the photographers." />
      <Prose>
        <ul>
          {Object.values(PHOTOS).map((p) => (
            <li key={p.src}>
              <a href={p.page}>{p.alt}</a> by <a href={p.profile}>{p.by}</a>
            </li>
          ))}
        </ul>
      </Prose>
    </>
  );
}

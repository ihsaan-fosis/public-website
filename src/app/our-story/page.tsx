import type { Metadata } from "next";
import { ChallengeAnswer } from "@/components/challenge-answer";
import { GalleryParallax, PartnersSection } from "@/components/sections";
import {
  PurposeChapter,
  StoryContinues,
  TeamChapter,
  ValuesChapter,
  WhoChapter,
} from "@/components/story";
import { ButtonLink, PhotoHero } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Our Story",
  description:
    "Discover how IHSAAN helps Muslim students across the UK and Ireland access mentorship, networks and faith-conscious career opportunities.",
  path: "/our-story",
  socialDescription: "IHSAAN unlocks Muslim student talent through mentorship, networks and career opportunities.",
});

export default function OurStoryPage() {
  return (
    <>
      <PhotoHero
        image="/media/gallery/networking-hall.webp"
        title="Our story."
        intro="Talent is everywhere. Opportunity should be too. Here is who stands behind IHSAAN, and what we stand for."
      />
      <div className="page-flow">
        <ChallengeAnswer />
        <WhoChapter />
        <PurposeChapter />
        <ValuesChapter />
        <PartnersSection />
        <TeamChapter />
        <GalleryParallax
          action={
            <ButtonLink href="/gallery" tone="ghost">
              View the gallery
            </ButtonLink>
          }
        />
      </div>

      <StoryContinues />
    </>
  );
}

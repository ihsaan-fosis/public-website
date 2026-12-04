import type { Metadata } from "next";
import { PhotoCards } from "@/components/photo-cards";
import { ClosingCta, PartnersSection } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import { ABOUT_PAGES } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Get to know IHSAAN: our story, our impact and moments from our programmes for Muslim students across the UK and Ireland.",
  path: "/about",
  socialDescription: "IHSAAN's story, impact and gallery.",
});

export default function AboutPage() {
  return (
    <>
      <PhotoHero
        image="/media/gallery/conference-lecture-panel.webp"
        title="About IHSAAN."
        intro="Who we are, what we have achieved so far, and moments from our programmes."
      />

      <div className="page-flow">
        <Section labelledBy="about-pages-title">
          <SectionHeading id="about-pages-title" title="Get to know us" />
          <PhotoCards cards={ABOUT_PAGES.map(({ label, ...page }) => ({ ...page, title: label }))} />
        </Section>

        <PartnersSection />
      </div>

      <ClosingCta title="Become part of IHSAAN." />
    </>
  );
}

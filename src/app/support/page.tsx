import type { Metadata } from "next";
import { PhotoCards } from "@/components/photo-cards";
import { ClosingCta, PartnersSection } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import { SUPPORT_PAGES } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Support us",
  description:
    "Volunteer with IHSAAN, mentor Muslim students, partner as an organisation or donate to help them move from the classroom to a career.",
  path: "/support",
  socialDescription: "Volunteer, mentor, partner or donate to support IHSAAN.",
});

export default function SupportPage() {
  return (
    <>
      <PhotoHero
        image="/media/gallery/conference-audience.webp"
        title="Support IHSAAN"
        intro="Give your time, your experience or your sadaqah to help Muslim students move from the classroom to a career."
      />

      <div className="page-flow">
        <Section labelledBy="support-pages-title">
          <SectionHeading id="support-pages-title" title="Choose how to help" />
          <PhotoCards cards={SUPPORT_PAGES.map(({ label, ...page }) => ({ ...page, title: label }))} />
        </Section>

        <PartnersSection />
      </div>

      <ClosingCta title="Help the next student get started" />
    </>
  );
}

import type { Metadata } from "next";
import { PhotoCards } from "@/components/photo-cards";
import { ClosingCta, PartnersSection } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import { PROGRAMME_PAGES } from "@/content/programmes";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Programmes",
  description:
    "Career conferences, internships, insight events, workshops, hackathons and mentorship for Muslim students across the UK and Ireland.",
  path: "/programmes",
  socialDescription: "Everything IHSAAN offers Muslim students and young professionals across the UK and Ireland.",
});

export default function ProgrammesPage() {
  return (
    <>
      <PhotoHero
        image="/media/impact-wide.webp"
        title="Explore what we offer."
        intro="Six ways IHSAAN connects Muslim students and young professionals with employers, mentors and opportunities."
      />

      <div className="page-flow">
        <Section labelledBy="all-programmes-title">
          <SectionHeading id="all-programmes-title" title="Find your starting point" />
          <PhotoCards
            cards={PROGRAMME_PAGES.map(({ slug, title, summary, photo }) => ({ href: `/programmes/${slug}`, title, summary, photo }))}
          />
        </Section>

        <PartnersSection />
      </div>

      <ClosingCta title="Find your next opportunity." />
    </>
  );
}

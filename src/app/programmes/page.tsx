import type { Metadata } from "next";
import { PhotoCards } from "@/components/photo-cards";
import { ClosingCta } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import { PROGRAMME_PAGES } from "@/content/programmes";
import { PROGRAMMES } from "@/content/site";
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
        title="Explore what we offer"
        intro="Six ways IHSAAN connects Muslim students and young professionals with employers, mentors and opportunities."
      />

      <div className="page-flow">
        <Section labelledBy="all-programmes-title">
          <SectionHeading id="all-programmes-title" title="Find your starting point" />
          <PhotoCards
            cards={PROGRAMME_PAGES.map(({ slug, title, summary }) => ({
              href: `/programmes/${slug}`,
              title,
              summary,
              // The same photo the home carousel shows for this programme.
              photo: PROGRAMMES.find((programme) => programme.slug === slug)!.photo,
            }))}
          />
        </Section>
      </div>

      <ClosingCta title="Find your next opportunity" />
    </>
  );
}

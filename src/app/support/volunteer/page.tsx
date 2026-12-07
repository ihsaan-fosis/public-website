import type { Metadata } from "next";
import { ClosingCta } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import { VolunteerOpenings } from "@/components/volunteer-openings";
import { pageMetadata } from "@/lib/metadata";
import { getVolunteerOpenings } from "@/lib/volunteer-roles";

export const metadata: Metadata = pageMetadata({
  title: "Volunteer",
  description: "Volunteer with IHSAAN and help run programmes for Muslim students across the UK and Ireland.",
  path: "/support/volunteer",
  socialDescription: "Volunteer with IHSAAN.",
});

// Roles come from the member platform, so each request reads the current board instead of freezing it at build time.
export const dynamic = "force-dynamic";

export default async function VolunteerPage() {
  const openings = await getVolunteerOpenings();
  return (
    <>
      <PhotoHero
        image="/media/gallery/workshop-tables.webp"
        title="Volunteer with IHSAAN"
        intro="Give your time to the team and help Muslim students move from the classroom to a career."
      />

      <div className="page-flow">
        <Section id="volunteer" labelledBy="volunteer-title" className="scroll-mt-24">
          <SectionHeading id="volunteer-title" title="Volunteer" />
          <VolunteerOpenings openings={openings} />
        </Section>
      </div>

      <ClosingCta title="Help the next student get started" />
    </>
  );
}

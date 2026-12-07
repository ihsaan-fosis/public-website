import type { Metadata } from "next";
import { InvolvementActions } from "@/components/involvement-actions";
import { ClosingCta } from "@/components/sections";
import { PhotoHero, Section, SectionHeading } from "@/components/ui";
import { ORGANISATION_ACTIONS, PROFESSIONAL_ACTIONS } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Professionals and organisations",
  description:
    "Mentor Muslim students, join the IHSAAN professional and alumni networks, or partner with IHSAAN as an organisation.",
  path: "/support/professionals",
  socialDescription: "Mentor, join our networks or partner with IHSAAN.",
});

export default function ProfessionalsPage() {
  return (
    <>
      <PhotoHero
        image="/media/gallery/hackathon-mentor.webp"
        title="Share your experience"
        intro="Mentor Muslim students, join our networks, or partner with IHSAAN as an organisation."
      />

      <div className="page-flow">
        <Section id="professionals" labelledBy="professionals-title" className="scroll-mt-24">
          <SectionHeading id="professionals-title" title="For professionals" />
          <InvolvementActions
            actions={PROFESSIONAL_ACTIONS}
            photo={{ src: "/media/gallery/hackathon-mentor.webp", alt: "A mentor advising two students at a laptop during an IHSAAN hackathon" }}
          />
        </Section>

        <Section id="organisations" labelledBy="organisations-title" className="scroll-mt-24">
          <SectionHeading id="organisations-title" title="For organisations" />
          <InvolvementActions
            actions={ORGANISATION_ACTIONS}
            photo={{ src: "/media/gallery/employer-pitch.webp", alt: "A Redwood Founders representative talking with students at an IHSAAN careers fair" }}
          />
        </Section>
      </div>

      <ClosingCta title="Help the next student get started" />
    </>
  );
}

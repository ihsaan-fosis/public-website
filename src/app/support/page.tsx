import type { Metadata } from "next";
import { AcceptCookiesButton, ConsentGate, CookieBanner, WithdrawConsentButton } from "@/components/cookie-consent";
import { InvolvementActions } from "@/components/involvement-actions";
import { ButtonLink, PhotoHero, Section, SectionHeading } from "@/components/ui";
import { VolunteerOpenings } from "@/components/volunteer-openings";
import { PUBLIC_DESTINATIONS } from "@/content/links";
import { ORGANISATION_ACTIONS, PROFESSIONAL_ACTIONS } from "@/content/site";
import { VOLUNTEER_INTRO } from "@/content/volunteer";
import { pageMetadata } from "@/lib/metadata";
import { getVolunteerOpenings } from "@/lib/volunteer-roles";

export const metadata: Metadata = pageMetadata({
  title: "Support us",
  description:
    "Volunteer with IHSAAN, mentor Muslim students, partner as an organisation or donate to help them move from the classroom to a career.",
  path: "/support",
  socialDescription: "Volunteer, mentor, partner or donate to support IHSAAN.",
});

// Roles come from the member platform, so each request reads the current board instead of freezing it at build time.
export const dynamic = "force-dynamic";

export default async function SupportPage() {
  const openings = await getVolunteerOpenings();
  const { donateCheckout, donateCampaign } = PUBLIC_DESTINATIONS;
  return (
    <>
      <PhotoHero
        image="/media/gallery/conference-audience.webp"
        title="Support IHSAAN."
        intro="Give your time, your experience or your sadaqah to help Muslim students move from the classroom to a career."
      />

      <Section id="volunteer" labelledBy="volunteer-title" className="scroll-mt-24">
        <SectionHeading id="volunteer-title" title="Volunteer" aside={VOLUNTEER_INTRO.unpaidNote} />
        <VolunteerOpenings openings={openings} />
      </Section>

      <Section id="professionals" labelledBy="professionals-title" className="scroll-mt-24 pt-0 sm:pt-0">
        <SectionHeading id="professionals-title" title="For professionals" />
        <InvolvementActions
          actions={PROFESSIONAL_ACTIONS}
          photo={{ src: "/media/gallery/hackathon-mentor.webp", alt: "A mentor advising two students at a laptop during an IHSAAN hackathon" }}
        />
      </Section>

      <Section id="organisations" labelledBy="organisations-title" className="scroll-mt-24 pt-0 sm:pt-0">
        <SectionHeading id="organisations-title" title="For organisations" />
        <InvolvementActions
          actions={ORGANISATION_ACTIONS}
          photo={{ src: "/media/gallery/employer-pitch.webp", alt: "A Redwood Founders representative talking with students at an IHSAAN careers fair" }}
        />
      </Section>

      <Section id="donate" labelledBy="donate-title" className="scroll-mt-24 pt-0 sm:pt-0">
        <SectionHeading id="donate-title" title="Donate" />
        <div className="mt-10 mb-6 flex flex-col gap-4 text-sm leading-6 text-ink/65 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl">
            The form is hosted by LaunchGood. If it does not load, or you would rather read the full campaign first,
            open it on LaunchGood.
          </p>
          <ButtonLink href={donateCampaign.href} external tone="ghost">
            View the campaign
          </ButtonLink>
        </div>
        <ConsentGate
          fallback={
            <div className="flex flex-col items-start gap-5 rounded-[28px] border border-ink/10 p-6 sm:p-10">
              <p className="max-w-xl text-base leading-7 text-ink/80">
                The donation form is hosted by LaunchGood, which sets its own cookies. Accept cookies to load it here, or
                donate directly on LaunchGood with the link above.
              </p>
              <AcceptCookiesButton>Accept cookies and load the form</AcceptCookiesButton>
            </div>
          }
        >
          <div className="overflow-hidden rounded-[28px] border border-ink/10 bg-white">
            <iframe
              src={donateCheckout.href}
              title="Donate to IHSAAN on LaunchGood"
              loading="lazy"
              allow="payment"
              referrerPolicy="strict-origin-when-cross-origin"
              className="block h-[1500px] w-full sm:h-[1150px]"
            />
          </div>
          <p className="mt-4 text-xs leading-5 text-ink/65">
            LaunchGood sets its own cookies.{" "}
            <WithdrawConsentButton className="font-medium text-ink underline underline-offset-4">
              Remove the form and withdraw consent
            </WithdrawConsentButton>
            .
          </p>
        </ConsentGate>
        <CookieBanner />
      </Section>
    </>
  );
}

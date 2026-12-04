import type { Metadata } from "next";
import { AcceptCookiesButton, ConsentGate, CookieBanner, WithdrawConsentButton } from "@/components/cookie-consent";
import { InvolvementActions } from "@/components/involvement-actions";
import { ClosingCta } from "@/components/sections";
import { ButtonLink, PhotoHero, Section, SectionFooterAction, SectionHeading } from "@/components/ui";
import { VolunteerOpenings } from "@/components/volunteer-openings";
import { PUBLIC_DESTINATIONS } from "@/content/links";
import { ORGANISATION_ACTIONS, PROFESSIONAL_ACTIONS } from "@/content/site";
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
  const campaignLink = (
    <ButtonLink href={donateCampaign.href} external tone="ghost">
      View the campaign
    </ButtonLink>
  );
  return (
    <>
      <PhotoHero
        image="/media/gallery/conference-audience.webp"
        title="Support IHSAAN."
        intro="Give your time, your experience or your sadaqah to help Muslim students move from the classroom to a career."
      />

      <div className="page-flow">
        <Section id="volunteer" labelledBy="volunteer-title" className="scroll-mt-24">
          <SectionHeading id="volunteer-title" title="Volunteer" />
          <VolunteerOpenings openings={openings} />
        </Section>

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

        <Section id="donate" labelledBy="donate-title" className="scroll-mt-24">
          <SectionHeading
            id="donate-title"
            title="Donate"
            action={campaignLink}
          />
          <div className="mt-10">
            <ConsentGate
              fallback={
                <div className="flex flex-col items-start gap-5 rounded-[28px] border border-ink/10 p-6 sm:p-10">
                  <p className="max-w-xl text-base leading-7 text-ink/80">
                    The donation form is hosted by LaunchGood, which sets its own cookies. Accept cookies to load it here, or
                    donate directly on LaunchGood with the campaign link.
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
          </div>
          <SectionFooterAction>{campaignLink}</SectionFooterAction>
          <CookieBanner />
        </Section>
      </div>

      <ClosingCta title="Help the next student get started." />
    </>
  );
}

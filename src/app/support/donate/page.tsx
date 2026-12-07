import type { Metadata } from "next";
import { AcceptCookiesButton, ConsentGate, CookieBanner, WithdrawConsentButton } from "@/components/cookie-consent";
import { ClosingCta } from "@/components/sections";
import { ButtonLink, PhotoHero, Section, SectionFooterAction, SectionHeading } from "@/components/ui";
import { PUBLIC_DESTINATIONS } from "@/content/links";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Donate",
  description: "Donate to IHSAAN to help Muslim students move from the classroom to a career.",
  path: "/support/donate",
  socialDescription: "Donate to support IHSAAN.",
});

export default function DonatePage() {
  const { donateCheckout, donateCampaign } = PUBLIC_DESTINATIONS;
  const campaignLink = (
    <ButtonLink href={donateCampaign.href} external tone="ghost">
      View the campaign
    </ButtonLink>
  );
  return (
    <>
      <PhotoHero
        image="/media/impact-wide.webp"
        title="Give sadaqah"
        intro="Your gift helps Muslim students move from the classroom to a career."
      />

      <div className="page-flow">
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

      <ClosingCta title="Help the next student get started" />
    </>
  );
}

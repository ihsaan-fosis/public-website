import { ClosingCta } from "./sections";
import { PhotoHero, ButtonLink } from "./ui";

export function NotFoundContent() {
  return (
    <>
      <PhotoHero
        image="/media/hackathon-manchester-wide.webp"
        // Next ships the not-found boundary with every page, so its hero must not compete with the real page's LCP.
        lcp={false}
        title={"This page\ncould not be found"}
        intro="The link may be out of date, or the page may have moved."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/" tone="white">Back to home</ButtonLink>
          <ButtonLink href="/contact" tone="light-outline">
            Contact us
          </ButtonLink>
        </div>
      </PhotoHero>
      {/* The section gap, less the gutter of the photo frame above. */}
      <div className="pt-[calc(var(--section-gap)-0.5rem)] sm:pt-[calc(var(--section-gap)-0.75rem)]">
        <ClosingCta title="Find your way back in" />
      </div>
    </>
  );
}

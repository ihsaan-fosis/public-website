import { PostSections } from "@/components/blog-posts";
import { ContactSection } from "@/components/contact-section";
import { EventsSection } from "@/components/events-section";
import { LegacyHashRedirect } from "@/components/legacy-hash-redirect";
import { InvolvementCarousel } from "@/components/involvement-carousel";
import { ScrollWords } from "@/components/motion";
import { ClosingCta, FaqSection, ProgrammesCarousel } from "@/components/sections";
import { Container, displayClass, PhotoHero, ButtonLink, Section, SectionFooterAction, SectionHeading } from "@/components/ui";
import { VolunteerOpenings } from "@/components/volunteer-openings";
import {
  GET_INVOLVED,
  MEMBER_PORTAL_SIGNUP,
  MISSION,
  PROFESSIONALS_LINK,
  TAGLINE,
  VISION,
  VISION_KEY_PHRASES,
} from "@/content/site";
import { getPublishedBlogSummaries, type BlogPostSummary } from "@/lib/blog-catalog";
import { getPortalEvents, todayKey, toEventViews } from "@/lib/portal-events";
import { SITE_ORIGIN } from "@/lib/site";
import { getVolunteerOpenings } from "@/lib/volunteer-roles";

// Events, roles and posts change in the member portal, so each request reads them.
export const dynamic = "force-dynamic";

const HOME_POSTS_LIMIT = 3;

/** The blog routes fail loudly on an outage, but the home page only drops its blog section. */
async function getHomePosts(): Promise<readonly BlogPostSummary[]> {
  try {
    return await getPublishedBlogSummaries();
  } catch (error) {
    console.error("Could not load blog posts for the home page.", error);
    return [];
  }
}

// Google reads the site name shown above search results from WebSite data on the homepage.
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "IHSAAN",
  alternateName: ["IHSAAN Network"],
  url: `${SITE_ORIGIN}/`,
};

const OTHER_WAYS_LINK = (
  <ButtonLink href={PROFESSIONALS_LINK.href} tone="accent">
    Other ways to help
  </ButtonLink>
);

export default async function Home() {
  const [events, openings, posts] = await Promise.all([getPortalEvents(), getVolunteerOpenings(), getHomePosts()]);
  const now = Date.now();
  return (
    <>
      <LegacyHashRedirect />
      <PhotoHero
        tall
        image="/media/hero-poster.webp"
        video={{ src: "/media/hero-video.mp4", portraitSrc: "/media/hero-video-mobile.mp4" }}
        title={TAGLINE}
        intro={MISSION}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={PROFESSIONALS_LINK.href} tone="light-outline">
            Are you a professional?
          </ButtonLink>
          <ButtonLink href={GET_INVOLVED.href} tone="white">
            {MEMBER_PORTAL_SIGNUP.label}
          </ButtonLink>
        </div>
      </PhotoHero>

      <div className="page-flow">
        <section aria-labelledby="vision-title" className="relative">
          <Container>
            <h2
              id="vision-title"
              className={`max-w-6xl text-[2rem] leading-[1.18] sm:text-6xl sm:leading-[1.14] lg:text-[4.5rem] lg:leading-[1.1] ${displayClass}`}
            >
              <ScrollWords text={VISION} keyPhrases={VISION_KEY_PHRASES} />
            </h2>
          </Container>
        </section>

        <ProgrammesCarousel />

        <InvolvementCarousel />

        <EventsSection events={events ? toEventViews(events, now) : null} today={todayKey(now)} />

        <Section id="volunteer" labelledBy="volunteer-title" className="scroll-mt-24">
          <SectionHeading
            id="volunteer-title"
            title="Volunteer"
            reveal={false}
            action={OTHER_WAYS_LINK}
          />
          <VolunteerOpenings openings={openings} large />
          <SectionFooterAction>{OTHER_WAYS_LINK}</SectionFooterAction>
        </Section>

        <PostSections posts={posts} limit={HOME_POSTS_LIMIT} />

        <FaqSection />

        <ContactSection id="contact" title="Still have questions?" stickyTitle className="scroll-mt-24" />
      </div>

      <ClosingCta title="Start your career journey" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}

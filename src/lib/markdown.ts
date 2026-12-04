import {
  ABOUT_PAGES,
  CONTACT_EMAIL,
  FAQS,
  GET_INVOLVED,
  MEMBER_PORTAL,
  MEMBER_PORTAL_EVENTS_URL,
  MEMBER_PORTAL_SIGNUP,
  MISSION,
  NAV_LINKS,
  PROFESSIONALS_LINK,
  SOCIAL_LINKS,
  TAGLINE,
} from "../content/site";
import { VOLUNTEER_INTRO } from "../content/volunteer";
import { PRODUCTION_ORIGIN } from "./site";

function link(label: string, href: string): string {
  return `[${label}](${new URL(href, PRODUCTION_ORIGIN).href})`;
}

function section(title: string, ...lines: readonly string[]): string {
  return [`## ${title}`, ...lines].join("\n\n");
}

/** The homepage as Markdown, built from the same content the HTML page renders. */
export function homeMarkdown(): string {
  return [
    `# ${TAGLINE}`,
    MISSION,
    [link("Are you a professional?", PROFESSIONALS_LINK.href), link(MEMBER_PORTAL_SIGNUP.label, GET_INVOLVED.href)]
      .map((item) => `- ${item}`)
      .join("\n"),
    section("Events", link("All events in the member portal", MEMBER_PORTAL_EVENTS_URL)),
    section("Volunteer", VOLUNTEER_INTRO.unpaidNote, link("Open volunteer roles", "/support#volunteer")),
    section("Articles and blogs", link("All writing", "/resources")),
    section(
      "Frequently asked questions",
      ...FAQS.map((faq) => [`### ${faq.question}`, faq.answer, ...(faq.cta ? [link(faq.cta.label, faq.cta.href)] : [])].join("\n\n")),
    ),
    section("Still have questions?", link("Contact the team", "/contact")),
    section(
      "Start your career journey",
      "Programmes, mentors and opportunities for Muslim students across the UK and Ireland.",
      `- ${link("Contact us", "/contact")}\n- ${link("Apply now", GET_INVOLVED.href)}`,
    ),
    section(
      "Site",
      [...NAV_LINKS, ...ABOUT_PAGES, MEMBER_PORTAL].map(({ label, href }) => `- ${link(label, href)}`).join("\n"),
      `Email: ${CONTACT_EMAIL}`,
      SOCIAL_LINKS.map(({ label, href }) => `- ${link(label, href)}`).join("\n"),
    ),
  ].join("\n\n") + "\n";
}

/** A Markdown 404 body that points an agent back to the site's indexes. */
export function notFoundMarkdown(pathname: string): string {
  return [
    "# Page not found",
    `There is no page at \`${pathname}\` on the IHSAAN website.`,
    [link("Home", "/"), link("Sitemap", "/sitemap.xml"), link("llms.txt", "/llms.txt")].map((item) => `- ${item}`).join("\n"),
  ].join("\n\n") + "\n";
}

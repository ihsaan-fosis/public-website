import { PUBLIC_DESTINATIONS } from "./links";

export const CONTACT_EMAIL = "ihsaan@fosis.org.uk";

export const TAGLINE = "Faith. Excellence. Service.";

export const VISION =
  "We envision a world where every Muslim has the opportunity to fulfil their potential, unlock their dream career, and help build a more ethical society for all.";

/** The phrases the vision promises. They carry the emphasis wherever the vision is set large. */
export const VISION_KEY_PHRASES = ["Muslim", "potential", "opportunity", "dream career", "ethical society"] as const;

export const MISSION =
  "We equip Muslim students with the opportunities and networks to build careers rooted in faith, excellence, and service.";

export type NavLink = { href: string; label: string };

/** Top-level chrome item. Optional `children` render as a dropdown. */
export type NavItem = NavLink & { children?: readonly NavLink[] };

/** Programme detail pages in the Programmes dropdown. Overview stays on the parent link. */
export const PROGRAMME_NAV_LINKS: readonly NavLink[] = [
  { href: "/programmes/summer-internships", label: "Summer Internship Programme" },
  { href: "/programmes/career-conferences", label: "Career Conferences" },
  { href: "/programmes/hackathons", label: "Hackathons" },
  { href: "/programmes/mentorship", label: "Mentorship" },
  { href: "/programmes/insight-events", label: "Insight Events" },
  { href: "/programmes/webinars-workshops", label: "Webinars & Workshops" },
];

/** Pages in the About dropdown, each also a card on the `/about` overview. */
export const ABOUT_PAGES: readonly (NavLink & { summary: string; photo: { src: string; alt: string } })[] = [
  {
    href: "/our-story",
    label: "Our story",
    summary: "Why IHSAAN exists, what we stand for and the people behind it.",
    photo: { src: "/media/gallery/networking-hall.webp", alt: "Students networking in the hall at an IHSAAN career conference" },
  },
  {
    href: "/gallery",
    label: "Gallery",
    summary: "Moments from our career conferences, hackathons, internships and mentoring programmes.",
    photo: { src: "/media/gallery/hackathon-team.webp", alt: "A hackathon team smiling beside their project on a laptop" },
  },
];

/** Pages in the Support us dropdown, each also a card on the `/support` overview. */
export const SUPPORT_PAGES: readonly (NavLink & { summary: string; photo: { src: string; alt: string } })[] = [
  {
    href: "/support/volunteer",
    label: "Volunteer",
    summary: "Give your time to the team and help run programmes for Muslim students.",
    photo: { src: "/media/gallery/workshop-tables.webp", alt: "Volunteers and students working together at tables" },
  },
  {
    href: "/support/professionals",
    label: "Professionals and organisations",
    summary: "Mentor students, join our networks, or partner with us as an organisation.",
    photo: { src: "/media/gallery/hackathon-mentor.webp", alt: "A mentor advising two students at a laptop during an IHSAAN hackathon" },
  },
  {
    href: "/support/donate",
    label: "Donate",
    summary: "Give sadaqah to help Muslim students move from the classroom to a career.",
    photo: { src: "/media/impact-hd.webp", alt: "Students networking at an IHSAAN event" },
  },
];

export const NAV_LINKS: readonly NavItem[] = [
  { href: "/about", label: "About", children: ABOUT_PAGES },
  {
    href: "/programmes",
    label: "Programmes",
    children: PROGRAMME_NAV_LINKS,
  },
  { href: "/impact", label: "Impact" },
  { href: "/resources", label: "Resources" },
  { href: "/support", label: "Support us", children: SUPPORT_PAGES },
  { href: "/contact", label: "Contact" },
];

export const GET_INVOLVED: NavLink = { href: "/start", label: "Get started" };

export const PROFESSIONALS_LINK: NavLink = { href: "/support/professionals", label: "Professionals" };

export const MEMBER_PORTAL: NavLink = { href: "https://portal.ihsaan.network/sign-in", label: "Member portal" };

export const MEMBER_PORTAL_EVENTS_URL = "https://portal.ihsaan.network/events";

/** Portal sign-in that returns the visitor to this event, where they can register. */
export const memberPortalEventSignInUrl = (key: string) =>
  `https://portal.ihsaan.network/sign-in?${new URLSearchParams({ redirect_url: `/events/${encodeURIComponent(key)}` })}`;

/** Portal sign-up and sign-in that both return the visitor to the article they were reading. */
export const memberPortalArticleUrls = (path: string) => {
  const query = new URLSearchParams({ redirect_url: path });
  return {
    signUp: `https://portal.ihsaan.network/sign-up?${query}`,
    signIn: `https://portal.ihsaan.network/sign-in?${query}`,
  };
};

/** Events live in the member portal. Kept out of `NAV_LINKS` so the primary row stays readable. */
export const EVENTS_LINK: NavLink = { href: MEMBER_PORTAL_EVENTS_URL, label: "Events" };

export const MEMBER_PORTAL_SIGNUP: NavLink = {
  href: "https://portal.ihsaan.network/sign-up",
  label: "Start your career journey",
};

export const SOCIAL_LINKS: readonly NavLink[] = (["instagram", "linkedin", "tiktok", "youtube"] as const).map(
  (key) => PUBLIC_DESTINATIONS[key],
);

export const LEGAL_LINKS: readonly NavLink[] = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms and conditions" },
];

export type ActionLink = NavLink & { external?: boolean };

export type Photo = { src: string; alt: string; width: number; height: number };

export type Stat = { value: string; label: string };

export type Programme = { slug: string; title: string; photo: Photo };

export const PROGRAMMES: readonly Programme[] = [
  {
    slug: "career-conferences",
    title: "Career Conferences",
    photo: { src: "/media/gallery/london-conference-2024-wide.webp", alt: "Students listening to a speaker at an IHSAAN career conference in London", width: 2560, height: 1928 },
  },
  {
    slug: "summer-internships",
    title: "Summer Internship Programme",
    photo: { src: "/media/gallery/conference-workshop-brief.webp", alt: "A speaker leading a workshop for students at an IHSAAN career conference", width: 1500, height: 2000 },
  },
  {
    slug: "insight-events",
    title: "Insight Events",
    photo: { src: "/media/gallery/manchester-conference-2026.webp", alt: "An audience watching a panel at an IHSAAN careers conference", width: 2560, height: 1440 },
  },
  {
    slug: "webinars-workshops",
    title: "Webinars & Workshops",
    photo: { src: "/media/gallery/workshop-audience.webp", alt: "Students watching a talk in an IHSAAN event hall", width: 2560, height: 1707 },
  },
  {
    slug: "hackathons",
    title: "Hackathons",
    photo: { src: "/media/gallery/hackathon-coding-closeup.webp", alt: "A student coding at an IHSAAN hackathon", width: 2560, height: 1707 },
  },
  {
    slug: "mentorship",
    title: "Mentorship",
    // Card filled with the My Muslim Mentor mark from the member portal (`public/partners/mmm-mark.png`).
    photo: { src: "/media/mmm-mark-card-v3.webp", alt: "My Muslim Mentor mark", width: 1500, height: 2000 },
  },
];

export type Offer = { href: string; title: string; photo: Photo };

/** Home carousel order: the most exciting for a student first. */
const OFFER_ORDER: readonly Programme["slug"][] = [
  "summer-internships",
  "career-conferences",
  "hackathons",
  "mentorship",
  "insight-events",
  "webinars-workshops",
];

export const OFFERS: readonly Offer[] = OFFER_ORDER.map((slug) => {
  const { title, photo } = PROGRAMMES.find((programme) => programme.slug === slug)!;
  return { href: `/programmes/${slug}`, title, photo };
});

export type CarouselPartner = { name: string; href: string; src: string; width: number; height: number; opaque?: boolean; darkSrc?: string };

export type PartnerTier = { name: string; partners: readonly CarouselPartner[] };

export const PARTNER_TIERS: readonly PartnerTier[] = [
  {
    name: "Diamond partners",
    partners: [
      { name: "Accenture", href: "https://www.accenture.com/", src: "/partners/accenture.png", darkSrc: "/partners/dark/accenture.png", width: 960, height: 253 },
      { name: "PwC", href: "https://www.pwc.com/", src: "/partners/pwc.png", darkSrc: "/partners/dark/pwc.png", width: 500, height: 245 },
      { name: "Cube Network", href: "https://bio.site/cubenetwork", src: "/partners/cube_network.png", width: 173, height: 168 },
      { name: "Wahed", href: "https://www.wahed.com/", src: "/partners/wahed.png", width: 770, height: 133 },
      { name: "Deen Developers", href: "https://www.deendevelopers.com/", src: "/partners/deen_developers.png", darkSrc: "/partners/dark/deen_developers.png", width: 683, height: 340 },
      { name: "My Fridays", href: "https://myfridays.com/", src: "/partners/my_fridays.png", darkSrc: "/partners/dark/my_fridays.png", width: 552, height: 64 },
      { name: "Greentech", href: "https://gtaf.org/", src: "/partners/greentech.png", darkSrc: "/partners/dark/greentech.png", width: 842, height: 209 },
    ],
  },
  {
    name: "Gold partners",
    partners: [
      { name: "SMBF", href: "https://smbf.global/", src: "/partners/smbf.png", darkSrc: "/partners/dark/smbf.png", width: 552, height: 154 },
      { name: "MIPP", href: "https://www.muslimsinpp.org/", src: "/partners/mipp.png", darkSrc: "/partners/dark/mipp.png", width: 395, height: 168 },
      { name: "MIRE", href: "https://muslimsinrealestate.co.uk/", src: "/partners/mire.png", darkSrc: "/partners/dark/mire.png", width: 1524, height: 398 },
      { name: "Muslims at Amazon", href: "https://www.aboutamazon.co.uk/", src: "/partners/muslims_at_amazon.png", darkSrc: "/partners/dark/muslims_at_amazon.png", width: 418, height: 361 },
      { name: "MTF Finance", href: "https://www.mtf.co.nz/", src: "/partners/mtf_finance.png", darkSrc: "/partners/dark/mtf_finance.png", width: 738, height: 312 },
      { name: "National Rail", href: "https://www.nationalrail.co.uk/", src: "/partners/national_rail.png", darkSrc: "/partners/dark/national_rail.png", width: 450, height: 85 },
      { name: "Wharf Sisters", href: "https://www.instagram.com/wharfsistersnetwork/", src: "/partners/wharf_sisters_network.png", width: 459, height: 138 },
    ],
  },
];

export type InvolvementRoute = {
  title: string;
  body: string;
  points: readonly string[];
  /** Destinations listed with the route instead of `points` when it has more than one way in. */
  links?: readonly ActionLink[];
  cta: ActionLink;
  photo: Photo;
};

export const INVOLVEMENT_ROUTES: readonly InvolvementRoute[] = [
  {
    title: "Students",
    body: "Career conferences, hackathons, internships and mentoring for Muslim students.",
    points: ["Career guides & resources", "Professional networks", "Faith-conscious support", "Skills workshops"],
    cta: { href: GET_INVOLVED.href, label: "Get started" },
    photo: { src: "/media/gallery/heritage-hall-audience.webp", alt: "Students watching a partner brief in the heritage hall at an IHSAAN hackathon", width: 2560, height: 1707 },
  },
  {
    title: "Professionals",
    body: "Mentor students and join our professional and alumni networks.",
    points: [],
    links: [
      { href: PUBLIC_DESTINATIONS.myMuslimMentorSignup.href, label: "Become a mentor on MMM", external: true },
      { href: "/support/professionals#alumni", label: "Join the alumni network" },
      { href: PUBLIC_DESTINATIONS.whatsappCommunityForm.href, label: "Join the WhatsApp community", external: true },
    ],
    cta: { href: PROFESSIONALS_LINK.href, label: "Offer your time" },
    photo: { src: "/media/gallery/workshop-tables.webp", alt: "Professionals and students working together at tables", width: 2560, height: 1707 },
  },
  {
    title: "Organisations",
    body: "Host or sponsor a programme and meet Muslim students and graduates.",
    points: ["Employer access", "Faith-aligned roles", "Mentorship network", "Dedicated programme support"],
    cta: { href: "/support/professionals#organisations", label: "Host or sponsor" },
    photo: { src: "/media/gallery/employer-stand-redwood.webp", alt: "A Redwood Founders stand at a Midlands careers conference", width: 1920, height: 2560 },
  },
  {
    title: "Corporates",
    body: "Share internships and graduate roles, and meet Muslim talent at our events.",
    points: [],
    cta: { href: "/contact", label: "Talk to the team" },
    photo: { src: "/media/gallery/careers-fair-hall.webp", alt: "A busy hall of employer stands at an IHSAAN careers fair", width: 1400, height: 1866 },
  },
  {
    title: "Funders",
    body: "Donate to help Muslim students go from classroom to career.",
    points: [],
    cta: { href: "/support/donate", label: "Support our work" },
    photo: { src: "/media/impact-hd.webp", alt: "Students networking at an IHSAAN event", width: 3840, height: 2145 },
  },
  {
    title: "Networks",
    body: "Co-host workshops and panels, and connect your members with ours.",
    points: [],
    cta: { href: "/contact", label: "Collaborate with us" },
    photo: { src: "/media/gallery/networking-hall.webp", alt: "Students networking in the hall at an IHSAAN career conference", width: 2560, height: 1442 },
  },
  {
    title: "ISocs",
    body: "Partner with us on careers events for your members.",
    points: [],
    cta: { href: "/contact", label: "Work with us" },
    photo: { src: "/media/gallery/manchester-foyer.webp", alt: "Students gathering in a University of Manchester foyer", width: 2000, height: 1126 },
  },
];

export type InvolvementAction = {
  id: "professional" | "mentor" | "community" | "alumni" | "partner";
  title: string;
  body: string;
  cta: ActionLink;
  secondary?: ActionLink;
};

const INVOLVEMENT_ACTIONS: readonly InvolvementAction[] = [
  {
    id: "professional",
    title: "Professional network",
    body: "Professionals can offer their time by joining the IHSAAN professional network and its sector-specific chats through a short Google Form. The form opens on Google Forms, not on this website.",
    cta: { href: PUBLIC_DESTINATIONS.professionalNetworkForm.href, label: "Join the professional network", external: true },
  },
  {
    id: "mentor",
    title: "Mentor on My Muslim Mentor",
    body: "Professionals can mentor Muslim students through My Muslim Mentor. Sign up on the My Muslim Mentor website to register as a mentor. Its sign-up and booking happen there, not on this website.",
    cta: { href: PUBLIC_DESTINATIONS.myMuslimMentorSignup.href, label: "Become a mentor on MMM", external: true },
  },
  {
    id: "community",
    title: "WhatsApp community",
    body: "Apply to join the IHSAAN WhatsApp community through a short Google Form. Submitting the form is a request to join, not an automatic invitation, and admission is handled separately by IHSAAN. The form opens on Google Forms, not on this website.",
    cta: { href: PUBLIC_DESTINATIONS.whatsappCommunityForm.href, label: "Apply to join the WhatsApp community", external: true },
  },
  {
    id: "alumni",
    title: "Alumni network",
    body: "Alumni who want to stay connected with IHSAAN can register their interest, and the team may get in touch about it.",
    cta: { href: "/contact?topic=alumni", label: "Register alumni interest" },
  },
  {
    id: "partner",
    title: "Partner with IHSAAN",
    body: "Organisations can host or sponsor programmes, share opportunities and meet Muslim students and graduates through a partnership conversation with the team.",
    cta: { href: "/contact", label: "Partner with us" },
  },
];

export const PROFESSIONAL_ACTIONS = INVOLVEMENT_ACTIONS.filter(({ id }) => id !== "partner");
export const ORGANISATION_ACTIONS = INVOLVEMENT_ACTIONS.filter(({ id }) => id === "partner");

export type FaqItem = { question: string; answer: string; cta?: ActionLink };

export const FAQS: readonly FaqItem[] = [
  {
    question: "What is IHSAAN?",
    answer:
      "IHSAAN began with a simple belief: every Muslim student deserves equal access to the mentorship, networks and opportunities needed to build a meaningful career. The word Ihsaan means excellence, and we treat striving for the highest standard as a form of devotion to God. Today we work with students across universities in the UK and Ireland.",
  },
  {
    question: "What is the member portal?",
    answer:
      "The member portal is IHSAAN's digital home for members. Once you have an account, you can browse and sign up for events, connect with mentoring, read member resources and keep your details in one place, rather than filling in separate forms each time. Where they are available, you can also follow opportunities and applications there. This website stays open to everyone, and the portal is where you sign in to take part. To get started, create an account on our Get started page, or choose Member portal in the menu to sign in.",
    cta: { label: "Open the member portal", href: MEMBER_PORTAL.href, external: true },
  },
  {
    question: "Who can get involved?",
    answer:
      "Whatever your stage, there is a place for you. Students can join our career conferences, hackathons and internship programme. Professionals can mentor students or volunteer their time, and organisations can partner with us to host, sponsor or share opportunities. Students start on our Get started page, and professionals and organisations start on our Support us page.",
    cta: { label: "Get started", href: GET_INVOLVED.href },
  },
  {
    question: "What programmes does IHSAAN run?",
    answer:
      "We run six programmes: Career Conferences, Hackathons, Insight Events, Mentorship, the Summer Internship Programme, and Webinars and Workshops. Together they cover meeting employers, building skills, finding a mentor and gaining real experience, so you can start with whichever fits where you are right now.",
    cta: { label: "Explore programmes", href: "/programmes" },
  },
  {
    question: "Can I get a mentor?",
    answer:
      "Yes. Through My Muslim Mentor we offer 1:1 mentorship with professionals in your field, tailored to your goals. Since launching in June 2025 it has supported 1,307 mentees, with 150+ verified mentors across 15+ industries. If you are a working professional and would like to give back, you can sign up as a mentor there too.",
    cta: { label: "Visit My Muslim Mentor", href: PUBLIC_DESTINATIONS.myMuslimMentor.href, external: true },
  },
  {
    question: "Do you help students find internships?",
    answer:
      "We do. Through the IHSAAN Summer Internship Programme we work with employers who are actively opening internship pathways for Muslim talent, and for 2026 that meant 100+ internships secured across 30+ companies. Our insight events are a good way to get in front of employers too, though attending one does not guarantee an internship or a job offer.",
    cta: { label: "Explore the internship programme", href: "/programmes/summer-internships" },
  },
  {
    question: "Are your resources free?",
    answer:
      "Yes. Every one of our Career Guides is free to read, and we release new ones regularly. We share them on our social channels as they come out, so follow us there to hear first.",
  },
  {
    question: "How can my organisation partner with IHSAAN?",
    answer:
      "There are several ways, and we are happy to talk through what would suit you best. You can sponsor or host a career conference, provide mentors through our mentorship programmes, share internships and graduate roles with our community, or co-deliver workshops, panels and skills sessions. Get in touch through our contact page and we will take it from there.",
    cta: { label: "Partner with us", href: "/contact" },
  },
];

export const GALLERY: readonly Photo[] = [
  { src: "/media/gallery/workshop-audience.webp", alt: "Students watching a talk in an IHSAAN event hall", width: 2560, height: 1707 },
  { src: "/media/gallery/conference-audience-side.webp", alt: "Students listening to a speaker at an IHSAAN conference", width: 1928, height: 2560 },
  { src: "/media/gallery/students-studying.webp", alt: "A student working at a laptop during an IHSAAN session", width: 2560, height: 1707 },
  { src: "/media/gallery/employer-conversation-wide.webp", alt: "A student and an employer in conversation at a careers conference", width: 1440, height: 2560 },
  { src: "/media/gallery/students-collaborating.webp", alt: "Two students working together on laptops", width: 2560, height: 1707 },
  { src: "/media/gallery/employer-stand-redwood.webp", alt: "A Redwood Founders stand at a Midlands careers conference", width: 1920, height: 2560 },
  { src: "/media/gallery/hackathon-coding-closeup.webp", alt: "A student coding at a hackathon", width: 2560, height: 1707 },
  { src: "/media/gallery/conference-hall-wide.webp", alt: "A lecture theatre of students at an IHSAAN career conference", width: 1928, height: 2560 },
  { src: "/media/gallery/hackathon-bench.webp", alt: "Two hackathon participants smiling together on a bench", width: 1707, height: 2560 },
  { src: "/media/gallery/heritage-hall-audience.webp", alt: "Students watching a partner brief in the heritage hall at an IHSAAN hackathon", width: 2560, height: 1707 },
  { src: "/media/gallery/hackathon-three.webp", alt: "Three students working on laptops together at a hackathon", width: 2560, height: 1707 },
  { src: "/media/gallery/manchester-conference-2026.webp", alt: "An audience watching a panel at an IHSAAN careers conference", width: 2560, height: 1440 },
  { src: "/media/gallery/mentor-chat.webp", alt: "A woman taking notes during an IHSAAN session", width: 2560, height: 1710 },
  { src: "/media/gallery/workshop-tables.webp", alt: "Professionals and students working together at tables", width: 2560, height: 1707 },
  { src: "/media/gallery/speaker-portrait.webp", alt: "A speaker presenting at an IHSAAN workshop", width: 1710, height: 2560 },
  { src: "/media/gallery/students-at-work.webp", alt: "Students working together at an IHSAAN programme session", width: 2560, height: 1707 },
  { src: "/media/gallery/hackathon-long-table.webp", alt: "A long table of teams coding during an IHSAAN hackathon", width: 2560, height: 1707 },
  { src: "/media/gallery/london-conference-2024.webp", alt: "A speaker addressing students at an IHSAAN career conference", width: 2560, height: 1928 },
  { src: "/media/gallery/london-conference-2024-wide.webp", alt: "Students listening to a speaker at an IHSAAN career conference in London", width: 2560, height: 1928 },
  { src: "/media/gallery/hackathon-rows.webp", alt: "Teams of students coding together at an IHSAAN hackathon", width: 2560, height: 1707 },
  { src: "/media/career-conference-london-hd.webp", alt: "An audience at an IHSAAN career conference in London", width: 2560, height: 1928 },
  { src: "/media/gallery/conference-panel.webp", alt: "Students in a lecture theatre watching a panel at an IHSAAN career conference", width: 2000, height: 1126 },
  { src: "/media/gallery/hackathon-team.webp", alt: "A hackathon team smiling beside their project on a laptop", width: 2000, height: 1336 },
  { src: "/media/gallery/employer-stands.webp", alt: "Students meeting employers at the KPMG Network of Women stand", width: 2000, height: 1126 },
  { src: "/media/gallery/startup-talk.webp", alt: "A speaker presenting a startup talk beside an IHSAAN banner", width: 2000, height: 1500 },
  { src: "/media/gallery/hackathon-mentor.webp", alt: "A mentor leaning in to help a team during the hackathon", width: 2000, height: 1333 },
  { src: "/media/gallery/careers-fair.webp", alt: "A student speaking with an employer at a careers fair", width: 1400, height: 2488 },
  { src: "/media/gallery/networking-hall.webp", alt: "Students networking in the hall at an IHSAAN career conference", width: 2560, height: 1442 },
  { src: "/media/gallery/manchester-foyer.webp", alt: "Students gathering in a University of Manchester foyer", width: 2000, height: 1126 },
  { src: "/media/gallery/student-conversations.webp", alt: "Students talking between conference sessions", width: 2000, height: 1126 },
  { src: "/media/gallery/conference-audience.webp", alt: "An audience listening at an IHSAAN career conference", width: 2560, height: 1706 },
  { src: "/media/gallery/hackathon-discussion.webp", alt: "Students discussing their idea around a laptop", width: 2000, height: 1333 },
  { src: "/media/gallery/careers-evening.webp", alt: "Students at employer stands during an IHSAAN careers evening", width: 2000, height: 1126 },
  { src: "/media/gallery/hackathon-partners.webp", alt: "Participants coding beside a partner organisation banner", width: 2000, height: 1333 },
  { src: "/media/gallery/employer-pitch.webp", alt: "A Redwood Founders representative talking with a student at their stand", width: 2000, height: 1500 },
  { src: "/media/gallery/conference-selfie.webp", alt: "Students taking a group selfie at a careers fair", width: 1400, height: 1866 },
  { src: "/media/gallery/hackathon-talk-upright.webp", alt: "Audience watching a partner talk in the heritage hall", width: 1126, height: 2000 },
  { src: "/media/gallery/employer-conversations.webp", alt: "Students in conversation at employer tables", width: 2000, height: 1500 },
  { src: "/media/gallery/careers-fair-hall.webp", alt: "A busy hall of employer stands at an IHSAAN careers fair", width: 1400, height: 1866 },
  { src: "/media/gallery/networking-overhead.webp", alt: "An overhead view of students queuing to meet employers", width: 1400, height: 1866 },
  { src: "/media/gallery/hackathon-hall.webp", alt: "The heritage hall during a hackathon presentation", width: 977, height: 1600 },
  { src: "/media/career-conference-hd.webp", alt: "Audience at an IHSAAN career conference", width: 3840, height: 2162 },
  { src: "/media/hackathon-smiles.webp", alt: "Hackathon participants smiling and giving thumbs up at their table", width: 1280, height: 1600 },
  { src: "/media/impact-hd.webp", alt: "Students networking at an IHSAAN event", width: 3840, height: 2145 },
  { src: "/media/faithful-talent-hd.webp", alt: "Students listening to speakers at an informal IHSAAN session", width: 3840, height: 2378 },
  { src: "/media/opp-tracker-hd.webp", alt: "Students working together on a laptop", width: 2741, height: 3713 },
  { src: "/media/mmm-hd.webp", alt: "My Muslim Mentor stickers on a purple table", width: 2206, height: 3713 },
  { src: "/media/career-conferences-hd.webp", alt: "Students at an IHSAAN career conference", width: 3840, height: 3275 },
  { src: "/media/gallery/conference-hall-networking.webp", alt: "Students and employers mingling in a venue hall at an IHSAAN career conference", width: 2000, height: 1126 },
  { src: "/media/gallery/conference-stalls-hall.webp", alt: "Students gathered around employer stalls in a venue hall at an IHSAAN career conference", width: 2000, height: 1126 },
  { src: "/media/gallery/conference-lecture-panel.webp", alt: "A panel of speakers in front of students in a lecture theatre at an IHSAAN career conference", width: 2000, height: 1126 },
  { src: "/media/gallery/conference-workshop-brief.webp", alt: "A speaker leading a workshop for students at an IHSAAN career conference", width: 1500, height: 2000 },
  { src: "/media/gallery/conference-workshop-presenter.webp", alt: "A workshop leader talking students through a brief at an IHSAAN career conference", width: 1500, height: 2000 },
  { src: "/media/impact-wide.webp", alt: "A wide view of an IHSAAN programme", width: 2560, height: 900 },
];

/**
 * The strip shown on the home and Get started pages. Neither page repeats a photograph it has already shown, and
 * the archive holds the rest.
 */
export const GALLERY_PREVIEW: readonly Photo[] = [
  "/media/gallery/hackathon-rows.webp",
  "/media/gallery/networking-overhead.webp",
  "/media/gallery/hackathon-hall.webp",
  "/media/career-conferences-hd.webp",
  "/media/hackathon-smiles.webp",
  "/media/gallery/conference-hall-wide.webp",
  "/media/gallery/conference-audience-side.webp",
  "/media/gallery/students-studying.webp",
  "/media/gallery/careers-fair-hall.webp",
].map((src) => {
  const photo = GALLERY.find((candidate) => candidate.src === src);
  if (!photo) throw new Error(`Gallery preview photo is not in GALLERY: ${src}`);
  return photo;
});

export type VolunteerOpening = {
  slug: string;
  title: string;
  team: string;
  availability: string;
  location: string;
  /** Plain text. Blank lines separate paragraphs. When absent, the board shows no description button. */
  description?: string;
};

const CONTENT_DESIGNER_DESCRIPTION = [
  "Purpose of the role",
  "You will create clear, engaging, and on-brand content that represents IHSAAN across our events, webinars, and campaigns. Working with creative freedom and regular check-ins with the IHSAAN team, you will help ensure our visual identity is clean, consistent, and aligned with our vision, supporting IHSAAN's mission of empowering Muslim students to unlock their dream careers.",
  "Key responsibilities",
  "You will design content for IHSAAN events, webinars, and campaigns, taking a creative vision for each project in line with current trends.",
  "You will use IHSAAN's existing brand guidelines as the foundation for all designs, maintaining a consistent visual identity across every platform.",
  "You will manage multiple projects at once, keeping to timelines and taking initiative to move work forward.",
  "You will check designs carefully for accuracy, quality, and consistency before they are shared.",
  "You will contribute graphics to the Media Team when needed, supporting collaboration across divisions.",
  "You will attend periodic check-ins with the IHSAAN team to make sure designs align with the organisation's vision and priorities.",
  "Success metrics",
  "Content across all platforms looks consistent, polished, and recognisably IHSAAN.",
  "Designs for events, webinars, and campaigns are delivered on time and to a high standard.",
  "Brand guidelines are applied accurately, with few or no corrections needed after review.",
  "Multiple projects are managed smoothly, with clear communication on progress and deadlines.",
  "The Media Team receives timely, high-quality graphics when they ask for support.",
  "The team feels confident that the design work reflects IHSAAN's vision and appeals to Muslim students and professionals.",
].join("\n\n");

const VIDEO_CONTENT_EDITOR_DESCRIPTION = [
  "Purpose of the role",
  "You will create high-quality, impactful video content that reflects IHSAAN's identity and connects with our audience. By producing short-form videos and reels that work well with platform algorithms, you will shape how IHSAAN is perceived and strengthen our presence, spreading our mission of empowering Muslim students to unlock their dream careers to young Muslims across the UK.",
  "Key responsibilities",
  "You will collaborate with different teams to create short-form content, including videos and reels, that is engaging and on-brand.",
  "You will edit and repurpose existing material, such as webinars, into new content that reaches a wider audience.",
  "You will take a creative vision for each project in line with current trends, keeping up with what works on each platform.",
  "You will have the chance to work on several projects at once, keeping to timelines and communicating progress clearly.",
  "You will contribute graphics to the Media Team when needed, supporting collaboration across divisions.",
  "You will maintain a consistent visual identity across all video and social content.",
  "You will appear on camera when a project calls for it, so confidence speaking on camera is important.",
  "Success metrics",
  "Short-form videos and reels are high quality, engaging, and published consistently.",
  "Existing material, such as webinars, is regularly repurposed into fresh content.",
  "Content reflects current trends and resonates with young Muslims across the UK.",
  "All video content looks consistent and recognisably IHSAAN.",
  "Multiple projects are managed smoothly, with deadlines met and clear communication with other teams.",
  "The Media Team receives timely, high-quality graphics when they ask for support.",
  "The team feels confident that video content represents IHSAAN's mission and strengthens its presence.",
].join("\n\n");

/** Fallback roles for the openings board, used when the member platform's `CONVEX_URL` is unset or unreachable. Live roles come from `getVolunteerOpenings` in `src/lib/volunteer-roles.ts`. Each opens the application form in a modal. */
export const VOLUNTEER_OPENINGS: readonly VolunteerOpening[] = [
  {
    slug: "general-application",
    title: "General Application",
    team: "General",
    availability: "3-4 hours per week",
    location: "Remote UK / IE",
    description: [
      "About IHSAAN",
      "IHSAAN empowers every Muslim student and young professional with opportunities, resources and networks to unlock their dream careers, so that they can build a more God-conscious and ethical society.",
      "Who should apply",
      "We accept applications from everyone who is passionate and wants to make a difference, even if you are not sure where you might fit. Whether you want to help organise events, create resources, support communications, build partnerships, expand our network or contribute in other ways, there are plenty of opportunities to get involved and make an impact.",
      "Commitment",
      "We are a volunteer-led organisation, so all positions are unpaid. We ask for a minimum of 3-4 hours per week.",
    ].join("\n\n"),
  },
  {
    slug: "content-designer",
    title: "Content Designer",
    team: "Media",
    availability: "3-4 hours per week",
    location: "Remote UK / IE",
    description: CONTENT_DESIGNER_DESCRIPTION,
  },
  {
    slug: "video-content-editor",
    title: "Video Content Editor",
    team: "Media",
    availability: "3-4 hours per week",
    location: "Remote UK / IE",
    description: VIDEO_CONTENT_EDITOR_DESCRIPTION,
  },
];

export const VOLUNTEER_INTRO = {
  unpaidNote: "We are a volunteer-led organisation, so all positions are unpaid.",
} as const;

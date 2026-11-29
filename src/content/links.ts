type Destination = { readonly href: string; readonly label: string };

/**
 * Approved external destinations, each written once so every page that links to it agrees.
 * Deliberately absent until the owners confirm or repair them: the alumni signup (404 at collection),
 * the membership form, the DCU alumni panel (its end time is disputed)
 * and the hidden opportunities tracker.
 */
export const PUBLIC_DESTINATIONS = {
  eventsCalendar: { href: "https://luma.com/calendar/cal-8amaiM2VigRIqjq", label: "IHSAAN events calendar on Luma" },
  myMuslimMentor: { href: "https://mymuslimmentor.com/", label: "My Muslim Mentor" },
  myMuslimMentorSignup: { href: "https://mymuslimmentor.com/signup", label: "My Muslim Mentor sign-up" },
  careerGuides: { href: "https://ihsaannetwork.notion.site/careers-essentials", label: "IHSAAN Careers Essentials guides" },
  civilServiceReflection: {
    href: "https://ihsaanbyfosis.notion.site/ihsaan-reflection-civil-service-summer-internship",
    label: "Civil Service summer internship reflection",
  },
  whatsappCommunityForm: {
    href: "https://docs.google.com/forms/d/e/1FAIpQLSehrwaRiPVkVI3UVq23jv4SZBZ540kC2D-PW84OeUIT9FIu6Q/viewform",
    label: "IHSAAN WhatsApp Community form",
  },
  professionalNetworkForm: {
    href: "https://docs.google.com/forms/d/e/1FAIpQLSdrT7sgjnP6aqgL6qLwcEQZWr_qHHlf9AWa6Qr8ZEr77I9gTQ/viewform",
    label: "Sector-Specific Chats for Professionals form",
  },
  donateCampaign: {
    href: "https://www.launchgood.com/v4/campaign/empower_muslim_students_to_unlock_their_dream_careers?src=7018101",
    label: "Empower Muslim students to unlock their dream careers on LaunchGood",
  },
  donateCheckout: {
    href: "https://www.launchgood.com/v4/checkout/empower_muslim_students_to_unlock_their_dream_careers?redirectURL=https%3A%2F%2Fwww.launchgood.com%2Fv4%2Fthankyou%2Fempower_muslim_students_to_unlock_their_dream_careers&type=rebuild&src=7018101&currency=GBP&amount=5",
    label: "IHSAAN donation checkout on LaunchGood",
  },
  instagram: { href: "https://www.instagram.com/ihsaan.network/", label: "Instagram" },
  linkedin: { href: "https://www.linkedin.com/company/ihsaan-network/", label: "LinkedIn" },
  tiktok: { href: "https://www.tiktok.com/@ihsaan.network", label: "TikTok" },
  youtube: { href: "https://www.youtube.com/@IHSAAN.network", label: "YouTube" },
  lawSpringWeekAcademy: { href: "https://luma.com/7bhqps51", label: "Law Spring Week Academy on Luma" },
  techSpringWeekAcademy: { href: "https://luma.com/3byu6cfc", label: "Tech Spring Week Academy on Luma" },
  financeSpringWeekAcademy: { href: "https://luma.com/kj5ognal", label: "Finance Spring Week Academy on Luma" },
  irelandCareerConference2026: {
    href: "https://luma.com/hafri5tc",
    label: "IHSAAN Ireland Career Conference 2026 on Luma",
  },
} as const satisfies Record<string, Destination>;

export type DestinationKey = keyof typeof PUBLIC_DESTINATIONS;

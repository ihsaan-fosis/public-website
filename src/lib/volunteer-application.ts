import { z } from "zod";

export const CV_MAX_BYTES = 10 * 1024 * 1024;
export const PORTFOLIO_MAX_BYTES = 100 * 1024 * 1024;
/** The last option reveals a free-text answer, so the stored value is that text. */
export const HEARD_ABOUT_OPTIONS = ["Instagram", "LinkedIn", "WhatsApp", "An IHSAAN event or webinar", "Other"] as const;

export function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function answer(maxWords: number) {
  return z
    .string()
    .trim()
    .min(1, "Answer this question.")
    .max(2000, "Shorten this answer.")
    .refine((value) => wordCount(value) <= maxWords, `Keep this to ${maxWords} words or fewer.`);
}

/** The questions on the form, shared by the browser and the server so both apply the same rules. */
export const volunteerApplicationFieldsSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your full name.").max(200, "Keep this under 200 characters."),
  gender: z.enum(["male", "female"], "Choose an option."),
  email: z.email("Enter a valid email address.").max(254, "Enter a valid email address."),
  phone: z.string().trim().min(1, "Enter your phone number.").max(40, "Enter a valid phone number."),
  city: z.string().trim().min(1, "Enter your city.").max(200, "Keep this under 200 characters."),
  linkedinUrl: z
    .url({ protocol: /^https?$/, error: "Enter the full link, starting with https://" })
    .max(500, "Enter a shorter link."),
  whyJoin: answer(150),
  contentDesignExperience: answer(150),
  communication: answer(100),
  socialMediaIdea: answer(100),
  canCommit: z.enum(["yes", "no"], "Choose an option."),
  heardAbout: z.string().trim().min(1, "Tell us how you heard about us.").max(200, "Keep this under 200 characters."),
});

export type VolunteerApplicationFields = z.infer<typeof volunteerApplicationFieldsSchema>;

/** What the browser sends once its files are uploaded. */
export const volunteerApplicationSchema = volunteerApplicationFieldsSchema.extend({
  roleSlug: z.string().trim().min(1).max(100),
  cvStorageId: z.string().min(1).max(200),
  portfolioStorageId: z.string().min(1).max(200),
  website: z.string().max(0).optional(),
});

export const uploadUrlsRequestSchema = z.object({
  turnstileToken: z.string().min(1, "Complete the security check.").max(2048, "Complete the security check."),
  website: z.string().max(0).optional(),
});

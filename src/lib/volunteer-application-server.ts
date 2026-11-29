import { ConvexHttpClient } from "convex/browser";
import { ConvexError } from "convex/values";
import { makeFunctionReference } from "convex/server";
import type { VolunteerApplicationFields } from "@/lib/volunteer-application";

const TIMEOUT_MS = 10_000;

type UploadUrls = { cvUploadUrl: string; portfolioUploadUrl: string };

type SubmitArgs = Omit<VolunteerApplicationFields, "canCommit"> & {
  secret: string;
  roleSlug: string;
  canCommit: boolean;
  cvStorageId: string;
  portfolioStorageId: string;
};

// The member platform owns these mutations. Both check the shared secret before they do anything.
const generateUploadUrls = makeFunctionReference<"mutation", { secret: string }, UploadUrls>(
  "volunteerApplications:generateUploadUrls",
);
const submitApplication = makeFunctionReference<"mutation", SubmitArgs, string>("volunteerApplications:submit");

/** Null when the member platform is not configured, so the routes can answer 503. */
export function volunteerBackend(): { call: <T>(run: (client: ConvexHttpClient, secret: string) => Promise<T>) => Promise<T> } | null {
  const url = process.env.CONVEX_URL;
  const secret = process.env.VOLUNTEER_SUBMIT_SECRET;
  if (!url || !secret) return null;

  const client = new ConvexHttpClient(url, {
    fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
  });
  return { call: (run) => run(client, secret) };
}

export function requestUploadUrls(client: ConvexHttpClient, secret: string): Promise<UploadUrls> {
  return client.mutation(generateUploadUrls, { secret });
}

export function submitVolunteerApplication(client: ConvexHttpClient, args: SubmitArgs): Promise<string> {
  return client.mutation(submitApplication, args);
}

/** The message a member-platform check wrote for the applicant, or null for any other failure. */
export function applicantMessage(error: unknown): string | null {
  return error instanceof ConvexError && typeof error.data === "string" ? error.data : null;
}

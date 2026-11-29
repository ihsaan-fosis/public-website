import { BodyTooLargeError, readJsonBody } from "@/lib/read-json-body";
import { volunteerApplicationSchema } from "@/lib/volunteer-application";
import { applicantMessage, submitVolunteerApplication, volunteerBackend } from "@/lib/volunteer-application-server";

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Step two of an application. The files are already in storage, so this request carries only
 * their IDs and the answers. The member platform refuses IDs it did not issue or has seen before.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    if (error instanceof BodyTooLargeError) return json({ error: "That application is too large." }, 413);
    return json({ error: "Send the form as JSON." }, 400);
  }

  const parsed = volunteerApplicationSchema.safeParse(payload);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]));
    if ("website" in fields) return json({ ok: true }, 200);
    return json({ error: "Check the highlighted fields.", fields }, 422);
  }

  const backend = volunteerBackend();
  if (!backend) {
    console.error("volunteer-application: CONVEX_URL or VOLUNTEER_SUBMIT_SECRET is not set");
    return json({ error: "Applications cannot be sent right now." }, 503);
  }

  const { fullName, gender, email, phone, city, linkedinUrl, whyJoin, contentDesignExperience, communication, socialMediaIdea, heardAbout, roleSlug, cvStorageId, portfolioStorageId } = parsed.data;
  try {
    await backend.call((client, secret) =>
      submitVolunteerApplication(client, {
        secret,
        roleSlug,
        fullName,
        gender,
        email,
        phone,
        city,
        linkedinUrl,
        whyJoin,
        contentDesignExperience,
        communication,
        socialMediaIdea,
        canCommit: parsed.data.canCommit === "yes",
        heardAbout,
        cvStorageId,
        portfolioStorageId,
      }),
    );
    return json({ ok: true }, 200);
  } catch (error) {
    const message = applicantMessage(error);
    if (message) return json({ error: message }, 422);
    console.error("volunteer-application: submit failed", error instanceof Error ? error.name : "unknown");
    return json({ error: "Your application could not be sent." }, 502);
  }
}

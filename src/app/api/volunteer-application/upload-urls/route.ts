import { readJsonBody, BodyTooLargeError } from "@/lib/read-json-body";
import { verifyTurnstile } from "@/lib/turnstile";
import { uploadUrlsRequestSchema } from "@/lib/volunteer-application";
import { requestUploadUrls, volunteerBackend } from "@/lib/volunteer-application-server";

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Step one of an application. A passed security check buys one pair of upload URLs, one for the
 * CV and one for the portfolio. The browser sends the files straight to Convex storage, because a
 * portfolio can be 100 MB, which is too large to pass through this Worker.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    if (error instanceof BodyTooLargeError) return json({ error: "That request is too large." }, 413);
    return json({ error: "Send the form as JSON." }, 400);
  }

  const parsed = uploadUrlsRequestSchema.safeParse(payload);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]));
    if ("website" in fields) return json({ ok: true }, 200);
    return json({ error: "Complete the security check.", fields }, 422);
  }

  const backend = volunteerBackend();
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (!backend || !turnstileSecret) {
    console.error("volunteer-application: CONVEX_URL, VOLUNTEER_SUBMIT_SECRET or TURNSTILE_SECRET_KEY is not set");
    return json({ error: "Applications cannot be sent right now." }, 503);
  }

  let human: boolean;
  try {
    human = await verifyTurnstile(parsed.data.turnstileToken, turnstileSecret, request.headers.get("CF-Connecting-IP"));
  } catch (error) {
    console.error("volunteer-application: Turnstile verification unavailable", error instanceof Error ? error.name : "unknown");
    return json({ error: "Your application could not be sent." }, 502);
  }
  if (!human) return json({ error: "The security check failed. Please try again." }, 403);

  try {
    return json({ ok: true, ...(await backend.call(requestUploadUrls)) }, 200);
  } catch (error) {
    console.error("volunteer-application: could not get upload URLs", error instanceof Error ? error.name : "unknown");
    return json({ error: "Your application could not be sent." }, 502);
  }
}

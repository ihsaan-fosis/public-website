"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { buttonClassName } from "@/components/ui";
import { FIELD, FIELD_ERROR, LABEL, TurnstileField } from "@/components/contact-form";
import { CONTACT_EMAIL } from "@/content/site";
import {
  CV_MAX_BYTES,
  HEARD_ABOUT_OPTIONS,
  PORTFOLIO_MAX_BYTES,
  volunteerApplicationFieldsSchema,
  wordCount,
} from "@/lib/volunteer-application";

type Status =
  | { state: "idle" }
  | { state: "sending"; step: string }
  | { state: "sent" }
  | { state: "error"; message: string };

type Errors = Record<string, string>;

const HEARD_OTHER = "Other";
const FILE_FIELD = `${FIELD} file:mr-3 file:rounded-full file:border-0 file:bg-ink/10 file:px-3 file:py-1 file:text-[13px] file:font-semibold file:text-ink`;

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {hint ? <p className="mt-1 text-[13px] text-ink/65">{hint}</p> : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className={FIELD_ERROR}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Choice({ legend, name, error, options }: { legend: string; name: string; error?: string; options: { value: string; label: string }[] }) {
  return (
    <fieldset>
      <legend className={LABEL}>{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-[15px] text-ink">
            <input type="radio" name={name} value={option.value} required className="size-4 accent-[var(--color-accent)]" />
            {option.label}
          </label>
        ))}
      </div>
      {error ? <p className={FIELD_ERROR}>{error}</p> : null}
    </fieldset>
  );
}

function Answer({ id, label, maxWords, error }: { id: string; label: string; maxWords: number; error?: string }) {
  const [words, setWords] = useState(0);
  return (
    <Field id={id} label={label} error={error} hint={`${words} of ${maxWords} words`}>
      <textarea
        id={id}
        name={id}
        rows={4}
        required
        onChange={(event) => setWords(wordCount(event.target.value))}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={FIELD}
      />
    </Field>
  );
}

async function upload(url: string, file: File): Promise<string> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!response.ok) throw new Error("upload failed");
  const body = (await response.json()) as { storageId?: unknown };
  if (typeof body.storageId !== "string") throw new Error("upload failed");
  return body.storageId;
}

async function postJson(path: string, body: unknown) {
  const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Errors; cvUploadUrl?: string; portfolioUploadUrl?: string };
  return { ok: response.ok, data };
}

export function VolunteerApplicationForm({ roleSlug }: { roleSlug: string }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [errors, setErrors] = useState<Errors>({});
  const [turnstileToken, setTurnstileToken] = useState("");
  const [checkAttempt, setCheckAttempt] = useState(0);
  const [heardAbout, setHeardAbout] = useState("");

  function refreshCheck() {
    setTurnstileToken("");
    setCheckAttempt((attempt) => attempt + 1);
  }

  function fail(message: string, fields: Errors = {}) {
    setErrors(fields);
    setStatus({ state: "error", message });
    refreshCheck();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");

    const heard = heardAbout === HEARD_OTHER ? text("heardAboutOther") : heardAbout;
    const parsed = volunteerApplicationFieldsSchema.safeParse({
      fullName: text("fullName"),
      gender: text("gender"),
      email: text("email"),
      phone: text("phone"),
      city: text("city"),
      linkedinUrl: text("linkedinUrl"),
      whyJoin: text("whyJoin"),
      contentDesignExperience: text("contentDesignExperience"),
      communication: text("communication"),
      socialMediaIdea: text("socialMediaIdea"),
      canCommit: text("canCommit"),
      heardAbout: heard,
    });

    const cv = form.get("cv");
    const portfolio = form.get("portfolio");
    const found: Errors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) found[String(issue.path[0] === "heardAbout" && heardAbout === HEARD_OTHER ? "heardAboutOther" : issue.path[0])] ??= issue.message;
    }
    if (!(cv instanceof File) || cv.size === 0) found.cv = "Upload your CV as a PDF.";
    else if (cv.type !== "application/pdf") found.cv = "The CV must be a PDF.";
    else if (cv.size > CV_MAX_BYTES) found.cv = "The CV must be 10 MB or smaller.";
    if (!(portfolio instanceof File) || portfolio.size === 0) found.portfolio = "Attach your portfolio or other work.";
    else if (portfolio.size > PORTFOLIO_MAX_BYTES) found.portfolio = "The portfolio must be 100 MB or smaller.";
    if (!turnstileToken) found.turnstileToken = "Complete the security check.";

    if (!parsed.success || Object.keys(found).length > 0 || !(cv instanceof File) || !(portfolio instanceof File)) {
      setErrors(found);
      setStatus({ state: "error", message: "Check the highlighted fields." });
      return;
    }

    setErrors({});
    try {
      setStatus({ state: "sending", step: "Checking" });
      const urls = await postJson("/api/volunteer-application/upload-urls", { turnstileToken, website: text("website") });
      if (!urls.ok || !urls.data.cvUploadUrl || !urls.data.portfolioUploadUrl) {
        fail(urls.data.error ?? "Your application could not be sent.", urls.data.fields);
        return;
      }

      setStatus({ state: "sending", step: "Uploading your files" });
      const [cvStorageId, portfolioStorageId] = await Promise.all([
        upload(urls.data.cvUploadUrl, cv),
        upload(urls.data.portfolioUploadUrl, portfolio),
      ]);

      setStatus({ state: "sending", step: "Sending" });
      const result = await postJson("/api/volunteer-application", { ...parsed.data, roleSlug, cvStorageId, portfolioStorageId, website: text("website") });
      if (!result.ok) {
        fail(result.data.error ?? "Your application could not be sent.", result.data.fields);
        return;
      }
      setStatus({ state: "sent" });
    } catch {
      fail("Your application could not be sent.");
    }
  }

  if (status.state === "sent") {
    return (
      <div role="status">
        <p className="text-xl font-extrabold tracking-[-0.02em] text-ink">Thank you for your application.</p>
        <p className="mt-3 max-w-md text-[15px] leading-7 text-ink/70">
          Our team reviews applications regularly. We will aim to get back to you soon, insha&apos;Allah.
        </p>
      </div>
    );
  }

  const sending = status.state === "sending";

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <p className="text-[13px] text-ink/65">All fields are required.</p>

      <Field id="fullName" label="What is your full name?" error={errors.fullName}>
        <input id="fullName" name="fullName" type="text" autoComplete="name" required aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "fullName-error" : undefined} className={FIELD} />
      </Field>

      <Choice
        legend="What is your gender?"
        name="gender"
        error={errors.gender}
        options={[
          { value: "male", label: "Male" },
          { value: "female", label: "Female" },
        ]}
      />

      <Field id="email" label="What is your email address?" error={errors.email}>
        <input id="email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} className={FIELD} />
      </Field>

      <Field id="phone" label="What is your phone number?" error={errors.phone}>
        <input id="phone" name="phone" type="tel" autoComplete="tel" required aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} className={FIELD} />
      </Field>

      <Field id="city" label="Which city are you based in?" error={errors.city}>
        <input id="city" name="city" type="text" autoComplete="address-level2" required aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? "city-error" : undefined} className={FIELD} />
      </Field>

      <Field id="cv" label="Please upload your CV as a PDF" hint="PDF only. Maximum 10 MB." error={errors.cv}>
        <input id="cv" name="cv" type="file" accept="application/pdf" required aria-invalid={Boolean(errors.cv)} aria-describedby={errors.cv ? "cv-error" : undefined} className={FILE_FIELD} />
      </Field>

      <Field id="linkedinUrl" label="Please include a link to your LinkedIn profile" error={errors.linkedinUrl}>
        <input id="linkedinUrl" name="linkedinUrl" type="url" inputMode="url" required placeholder="https://" aria-invalid={Boolean(errors.linkedinUrl)} aria-describedby={errors.linkedinUrl ? "linkedinUrl-error" : undefined} className={FIELD} />
      </Field>

      <Answer id="whyJoin" label="Why do you want to join the IHSAAN team?" maxWords={150} error={errors.whyJoin} />
      <Answer id="contentDesignExperience" label="Tell us briefly about your content design experience and how it relates to this role." maxWords={150} error={errors.contentDesignExperience} />

      <Field id="portfolio" label="Please attach your portfolio or any work that you have designed" hint="Any file type. Maximum 100 MB." error={errors.portfolio}>
        <input id="portfolio" name="portfolio" type="file" required aria-invalid={Boolean(errors.portfolio)} aria-describedby={errors.portfolio ? "portfolio-error" : undefined} className={FILE_FIELD} />
      </Field>

      <Answer id="communication" label="What do you think good communication within a team looks like and how would you contribute to this?" maxWords={100} error={errors.communication} />
      <Answer id="socialMediaIdea" label="What is one way you think IHSAAN could improve its social media presence or audience engagement?" maxWords={100} error={errors.socialMediaIdea} />

      <Choice
        legend="Can you dedicate 3-4 hours a week to this role?"
        name="canCommit"
        error={errors.canCommit}
        options={[
          { value: "yes", label: "Yes" },
          { value: "no", label: "No" },
        ]}
      />

      <div>
        <label htmlFor="heardAbout" className={LABEL}>
          How did you hear about us?
        </label>
        <Select value={heardAbout} onValueChange={setHeardAbout} required>
          <SelectTrigger id="heardAbout" aria-invalid={Boolean(errors.heardAbout)} className="mt-2">
            <SelectValue placeholder="Choose an option" />
          </SelectTrigger>
          <SelectContent>
            {HEARD_ABOUT_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.heardAbout ? <p className={FIELD_ERROR}>{errors.heardAbout}</p> : null}
        {heardAbout === HEARD_OTHER ? (
          <>
            <label htmlFor="heardAboutOther" className="sr-only">
              Tell us where you heard about us
            </label>
            <input id="heardAboutOther" name="heardAboutOther" type="text" required aria-invalid={Boolean(errors.heardAboutOther)} aria-describedby={errors.heardAboutOther ? "heardAboutOther-error" : undefined} className={FIELD} />
            {errors.heardAboutOther ? (
              <p id="heardAboutOther-error" className={FIELD_ERROR}>
                {errors.heardAboutOther}
              </p>
            ) : null}
          </>
        ) : null}
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="volunteer-website">Leave this field empty</label>
        <input id="volunteer-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <TurnstileField key={checkAttempt} onToken={setTurnstileToken} />
        {errors.turnstileToken ? <p className={FIELD_ERROR}>{errors.turnstileToken}</p> : null}
      </div>

      {status.state === "error" ? (
        <p role="alert" className="text-[14px] font-medium text-ink">
          {status.message}
          {Object.keys(errors).length === 0 ? (
            <>
              {" "}
              You can also email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
              .
            </>
          ) : null}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={sending} className={buttonClassName({ className: "disabled:opacity-60" })}>
          {sending ? "Sending" : "Submit application"}
        </button>
        {sending ? (
          <p role="status" className="text-[14px] text-ink/70">
            {status.step}. Keep this window open.
          </p>
        ) : null}
      </div>
    </form>
  );
}

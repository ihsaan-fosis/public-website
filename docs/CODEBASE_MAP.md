---
last_mapped: 2026-10-28
---

# Codebase map

This map describes the checkout, not the deployed site.
The public website uses Next.js 16 App Router, React 19, TypeScript, Tailwind
CSS 4, Bun, Vitest, and Oxlint.

The member portal is separate. Its repository is `ihsaan-fosis/member-platform`.
This repository has no member authentication, Clerk, or Convex browser runtime.
It reads published blog posts and open volunteer roles from the member
platform's Convex deployment through server-only, read-only calls, and it writes
volunteer applications there through two server routes. See
[blog publishing](BLOG-PUBLISHING.md) and the [product context](context.md).

## Routes

Public routes have these entry points:

| Route | Source |
| --- | --- |
| `/` | `src/app/page.tsx` |
| `/about` | `src/app/about/page.tsx` |
| `/our-story` | `src/app/our-story/page.tsx` |
| `/programmes` | `src/app/programmes/page.tsx` |
| `/programmes/[slug]` | `src/app/programmes/[slug]/page.tsx` |
| `/gallery` | `src/app/gallery/page.tsx` |
| `/impact` | `src/app/impact/page.tsx` |
| `/resources` | `src/app/resources/page.tsx` |
| `/resources/[slug]` | `src/app/resources/[slug]/page.tsx` |
| `/events/[key]` | `src/app/events/[key]/page.tsx` |
| `/contact` | `src/app/contact/page.tsx` |
| `/start` | `src/app/start/page.tsx` |
| `/support` | `src/app/support/page.tsx` |
| `/support/volunteer` | `src/app/support/volunteer/page.tsx` |
| `/support/professionals` | `src/app/support/professionals/page.tsx` |
| `/support/donate` | `src/app/support/donate/page.tsx` |
| `/tech-team` | `src/app/tech-team/page.tsx` |
| `/privacy`, `/terms` | `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` |
| `/404` | `src/app/404/page.tsx` |
| Unmatched routes | `src/app/not-found.tsx` |
| `/api/contact` | `src/app/api/contact/route.ts` |
| `/api/volunteer-application`, `/api/volunteer-application/upload-urls` | `src/app/api/volunteer-application/route.ts`, `src/app/api/volunteer-application/upload-urls/route.ts` |
| `/sitemap.xml`, `/robots.txt`, `/llms.txt` | `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/llms.txt/route.ts` |

`PROGRAMME_PAGES` supplies the programme slugs: `career-conferences`,
`summer-internships`, `insight-events`, `webinars-workshops`, `hackathons`, and
`mentorship`. The programme route sets `dynamicParams = false`.

## Redirects

`next.config.mjs` defines these redirects:

| Source | Destination |
| --- | --- |
| `www.ihsaan.network` | The same path on `https://ihsaan.network` |
| `/pages/*.html` | The matching destination in `LEGACY_PAGES` |
| `/programmes/opportunities-tracker` | `/programmes`, temporarily |
| `/get-involved` | `/start`, temporarily |
| `/ticket` | `/start` |
| `/blog`, `/blog/:slug` | `/resources`, `/resources/:slug` |
| `/programmes/faithful-talent` | `/programmes/summer-internships` |
| `/haqqathons` | `/programmes/hackathons` |
| `/mentoring` | `/programmes/mentorship` |

`src/content/legacy-routes.mjs` supplies the shared legacy map.
The server uses the page entries. `LegacyHashRedirect` uses the fragment map
for old homepage URLs.

## Content modules

Shared text, records, and destinations live in these modules:

| Path | Contents |
| --- | --- |
| `src/content/site.ts` | Navigation, mission, facts, programme cards, partners, involvement links, FAQs, and gallery records. |
| `src/content/programmes.ts` | Copy and records for programme detail pages. |
| `src/content/impact.ts` | Impact copy and figures from the IHSAAN Partnership Proposal 2026/27. Photos resolve through `GALLERY`. Each outcome links to the programme page that shows the quote. |
| `src/content/testimonials.ts` | Every student, employer and mentor quote, once. Programme pages and the conference outcome read from it. Portraits live in `public/media/testimonials/`. |
| `src/content/story.ts` | Organisation copy, team profiles, and conference-route data. |
| `src/content/career-essentials.ts`, `src/content/career-essentials.catalog.json` | Career guide content. Not rendered on the public site, which leaves guides to the member portal. |
| `src/content/links.ts` | Shared external destinations. |
| `src/content/events.ts` | Scheduled public events. |
| `src/content/volunteer.ts`, `src/content/tech-team.ts` | Fallback volunteer openings and tech-team profiles. Live openings come from `src/lib/volunteer-roles.ts`. |

## Shared UI

The main shared components have these responsibilities:

| Path | Responsibility |
| --- | --- |
| `src/app/layout.tsx` | Poppins, metadata base, theme initialization, skip link, header, footer, `RevealObserver`, and Organization JSON-LD. |
| `src/app/page.tsx` | The video hero, events, volunteer roles, latest articles and blogs, FAQ, contact form, closing action, and `LegacyHashRedirect`. |
| `src/components/ui.tsx` | `Container`, `Section`, `SectionTitle`, `SectionHeading`, `Eyebrow`, `ButtonLink`, `PhotoHero`, `PhotoFrame`, `displayClass`, and `revealDelay`. |
| `src/components/ui/` | Radix-based dialog and select components. |
| `src/components/sections.tsx` | Shared programme, impact, involvement, partner, gallery, FAQ, and photo sections. |
| `src/components/story.tsx`, `src/components/impact.tsx` | About and impact page sections. |
| `src/components/challenge-answer.tsx` | About page path and bridge scene, with answer copy in `src/content/challenge-answer.ts`. |
| `src/components/contact-form.tsx` | Client contact form and Turnstile widget. |
| `src/components/event-list.tsx` | Event list. |
| `src/components/events-section.tsx` | Home page events list and month calendar. |
| `src/components/contact-section.tsx`, `src/components/blog-posts.tsx` | Contact form section, and the article and blog blocks shared by the home and resources pages. |
| `src/components/resources-index.tsx`, `src/components/members-only.tsx` | The resources list, and the dialog that stands in for a locked article. |
| `src/components/volunteer-application-form.tsx` | Client volunteer application form: validation, challenge, file uploads, and submission. |
| `src/components/volunteer-openings.tsx` | Volunteer role list and application dialog. |
| `src/components/route-switcher.tsx`, `src/components/involvement-actions.tsx` | Member and professional next steps. |
| `src/components/site-header.tsx`, `src/components/site-footer.tsx` | Floating navigation, mobile menu, and footer. |
| `src/components/motion.tsx` | `RevealObserver`, `CountUp`, `ScrollWords`, `ThemeToggle`, `HeroVideo`, and `MarqueeGroup`. |
| `src/components/legacy-hash-redirect.tsx` | Client redirects for legacy homepage fragments. |
| `src/components/blog-cover.tsx` | `CoverImage`, the one cover renderer: `next/image` for this site's files, a plain `<img>` for portal-hosted addresses. |
| `src/components/article-hero.tsx` | `ArticleHero`, the article's opening frame, for local and remote covers. |
| `src/components/markdown-body.tsx` | Escaping Markdown renderer and heading extraction for portal article bodies. |
| `src/components/legal-page.tsx`, `src/components/not-found-content.tsx` | Legal page layout and the 404 body. |

`src/app/globals.css` defines Tailwind, brand tokens, theme tokens, photo tones,
and motion. `data-theme` on `<html>` selects the theme before the page paints.
The [design reference](IHSAAN-DESIGN.md) defines public-page layout rules.

## Server helpers and configuration

These files define shared behavior and deployment settings:

| Path | Responsibility |
| --- | --- |
| `src/lib/site.ts` | `SITE_ORIGIN` and `INDEXABLE`. Production canonicals use the apex domain. `VERCEL_ENV` controls indexing. |
| `src/lib/portal-events.ts` | Server-only reading and date formatting of public portal events. |
| `src/lib/blog-catalog.ts` | Server-only reading of published blog posts from Convex, with response validation. There is no checked-in fallback. |
| `src/lib/metadata.ts` | `pageMetadata()` and `DEFAULT_TITLE` for page, Open Graph, and Twitter metadata. |
| `src/lib/contact.ts`, `src/lib/turnstile.ts` | Contact schema, plain-text email construction, challenge verification, and hostname checks. |
| `src/lib/volunteer-application.ts`, `src/lib/volunteer-application-server.ts` | Volunteer form schema shared by browser and server, and the server-only Convex calls. |
| `src/lib/read-json-body.ts` | Size-limited JSON body reader for the API routes. |
| `src/lib/events.ts`, `src/lib/guide-markdown.tsx` | Event dates and guide markdown rendering. |
| `src/lib/theme.ts` | The pre-paint `themeScript` and the 12-hour limit on a manual theme choice. Otherwise the theme follows the system setting. |
| `src/lib/utils.ts` | The `cn` class helper and `keyWordFlags`, which marks the key-phrase words of the vision. |
| `next.config.mjs` | Redirects, image patterns, security headers, Content Security Policy, and OpenNext development initialization. |
| `open-next.config.ts`, `wrangler.jsonc` | Worker build target, prerendered asset cache, runtime bindings, and the apex and `www` custom-domain routes. |
| `oxlint.config.mjs`, `tools/oxlint/` | Oxlint, anti-slop rules, and shadcn lint rules. |
| `public/media/`, `public/partners/`, `public/icons/` | Photographs, video, logos, partner marks, and icons. |
| `public/blue-icon.svg`, `public/icon-dark.svg` | Theme-specific favicons. |

The contact route validates input, limits request bodies, verifies Turnstile,
and sends email through Resend. The [environment reference](ENVIRONMENT.md)
describes its configuration.

## Existing verification files

The repository includes these checks, among others:

| Path | Coverage |
| --- | --- |
| `src/app/seo.test.ts` | Sitemap, robots, metadata origins, and indexing. |
| `src/app/page.test.tsx` | Home page rendering. |
| `src/app/programmes/programmes.test.tsx` | Programme pages and route parameters. |
| `src/components/legacy-hash-redirect.test.tsx` | Fragment redirects. |
| `src/components/motion.test.tsx` | Motion helpers. |
| `src/components/site-header.test.tsx`, `src/components/site-footer.test.tsx` | Header and footer. |
| `src/test/setup.ts` | Shared Vitest setup. |
| `tests/integration/` | Contact security and HTTP checks against a running app. |

The [contributor guide](CONTRIBUTING.md#verify-the-change) defines the procedure
and the E2E-first policy for new coverage.

## Package scripts

`package.json` defines these scripts:

| Command | Behavior |
| --- | --- |
| `bun run dev` | Starts Next.js with Turbopack on port 3000. |
| `bun run build` | Builds the production Next.js app. |
| `bun run start` | Serves the production build. |
| `bun run test` | Runs Vitest in watch mode. |
| `bun run test:run` | Runs Vitest once. |
| `bun run test:integration` | Runs the integration configuration. HTTP checks require `BASE_URL` and a running server. |
| `bun run lint`, `bun run lint:oxlint` | Runs Oxlint with the repository rules. |
| `bun run preview` | Builds and previews the OpenNext Worker locally. |
| `bun run deploy` | Builds and deploys the Worker. Runs automatically on pushes to `main` after the checks in `.github/workflows/deploy.yml` pass. |
| `bun run indexnow` | Submits the production sitemap URLs to IndexNow (`scripts/indexnow-submit.mjs`, key file in `public/`). Add `-- --dry-run` to preview the payload. The deploy workflow also runs it best-effort after a production deploy. |

## Known limits

These constraints affect changes and verification:

- The Content Security Policy allows Turnstile scripts, connections, and frames,
  plus connections to `*.convex.cloud` for volunteer file uploads. Images may load over `https:` from any host so that portal
  covers render; other third-party embeds need an explicit review.
- `images.localPatterns` permits optimization only under `/media/**`.
  Partner logos under `/partners/` are outside that pattern.
- Restoring the hidden tracker requires consistent content, route, and redirect
  changes.
- Worker domain routes attach the apex and `www` hostnames, so check the live host
  rather than assuming the build target.
- Contact credentials can trigger real email delivery.
- Local agent files are ignored. Shared documentation is separate from those files.

## Source inventory

The following command lists tracked source, test, and public asset paths:

```bash
git ls-files src tests public
```

`package.json` is the source for script names and dependency versions.
The [contributor guide](CONTRIBUTING.md#maintain-shared-documentation) covers
updates to this map and the other guides.

# Product context

## Purpose and audience

The public website explains IHSAAN's work and connects Muslim students and
young professionals with programmes across the UK and Ireland.
It also gives parents, university partners, employers, funders, alumni, and
volunteers public information about the organisation.

Visitors can explore programmes, read the blog, contact the team, and continue
to an application or the member portal. Search engines and other crawlers receive
metadata, a sitemap, Organization JSON-LD, and `llms.txt`.

## Public site and member portal

The public site and the member portal are separate applications:

| Application | Repository | Domain |
| --- | --- | --- |
| Public website | `ihsaan-fosis/public-website` | `https://ihsaan.network` |
| Member portal | `ihsaan-fosis/member-platform` | `https://portal.ihsaan.network` |

Member login, programme operations, mentoring workflows, and private data belong
to the member portal. The public site has no authenticated dashboard, admin
tools, Clerk runtime, or Convex browser runtime.

The applications share brand guidance, not authentication or private data.
This separation keeps public content changes independent of member workflows.

Four recorded exceptions exist. Three are server-side, read-only calls to the
member platform's Convex deployment configured by `CONVEX_URL`. The fourth is the
volunteer application, described below.

`/` reads events with the public query `events:listPublic`, and `/events/[key]`
reads one event with `events:getPublic`. Both return public events and public
fields only, with hidden locations masked. The sign-up button on an event page
opens portal sign-in, which returns the visitor to the same event in the portal,
where registration happens. If `CONVEX_URL` is unset or the call fails, the page
says events could not be loaded. There is no checked-in fallback. `/` also links
students, professionals, organisations, corporates, funders, networks and ISocs
to the pages that serve them, and shows the open
volunteer roles, then up to three articles and three blogs, and omits either block
when it has nothing to show.

`/support/volunteer` reads open volunteer roles with the public query
`volunteerRoles:listOpen`. The query returns open roles and public fields only.
If `CONVEX_URL` is unset or the call fails, the page falls back to the roles in
`src/content/volunteer.ts`. Roles are managed in the member portal repository,
tracked in
[ihsaan-fosis/member-platform#8](https://github.com/ihsaan-fosis/member-platform/issues/8).

`/resources`, `/resources/[slug]`, `sitemap.xml` and `llms.txt` read published posts with
the public queries `blogPosts:listPublished` and `blogPosts:getPublished`. They
also list the portal's Resources articles under Articles, with the public
queries `resources:listPublic` and `resources:getBySlug`. The portal is the only
source. Staff can lock an article in the portal. The site lists it, receives no body,
and asks the visitor to sign up or sign in to read it. When `CONVEX_URL` is unset, or the catalogue is empty
or failing, no post is served. The one-time migration that must happen before
deploying is recorded in [blog publishing](BLOG-PUBLISHING.md).

The volunteer application form in the `/support/volunteer` modal writes to the portal so
staff can read applications in the admin workspace. `/api/volunteer-application/upload-urls`
checks a Turnstile challenge, then calls `volunteerApplications:generateUploadUrls`.
The browser sends the CV and portfolio straight to those Convex storage URLs.
`/api/volunteer-application` then calls `volunteerApplications:submit` with the
answers and the file IDs. Both mutations require the shared secret
`VOLUNTEER_SUBMIT_SECRET`, which exists as a Worker secret here and a Convex
environment value in the portal. The portal owns the table and the admin view.

## Public content

The website includes these areas:

- Home, the organisation's story, impact, and gallery.
- Programme pages for conferences, internships, insight events, webinars and
  workshops, hackathons, and mentorship.
- Events and blog articles.
- Member entry at `/start`, professional enquiries, volunteer openings, and the
  tech team.
- Contact, privacy, and terms.
- Links to external applications and the member portal.
- Compatibility redirects for legacy pages and homepage fragments.

Shared copy and destinations live in `src/content/`.
The opportunities tracker is hidden through a redirect to `/programmes`.
`/get-involved` and `/ticket` redirect to `/start`.

## Domains and deployment

The production canonical origin is `https://ihsaan.network`.
`src/lib/site.ts` fixes that origin for production builds, regardless of
`NEXT_PUBLIC_APP_URL`. `next.config.mjs` redirects `www` to the apex domain.
Local development uses `http://localhost:3000`.

The repository targets Cloudflare Workers through OpenNext.
`wrangler.jsonc` attaches the apex and `www` custom domains to that Worker, so
the Worker serves the public domain. The
[maintainer procedure](MAINTAINERS.md) separates release approval and live
verification from local development.

## Visual identity

The [design reference](IHSAAN-DESIGN.md) distinguishes the brand guide from
website-specific choices. Sections 1 to 8 record the brand source and its gaps.
Section 9 describes the public website.

Public pages use Poppins, photographs in rounded frames, large headings, and
text lists separated by thin rules. They do not use the member portal's
coloured panels or dashboard layouts. Theme tokens change between light and
dark mode. Photo overlays keep fixed colours.

## Change constraints

The project prioritizes clear public content over a larger feature set.
Content changes do not introduce member authentication or private data.
Shared text belongs in content modules rather than repeated page markup.
Analytics and third-party embeds require an explicit decision and a review of
the Content Security Policy.

Changes to navigation structure, domains, or member-platform integration need a
recorded decision. Launch copy, destination ownership, and restored programme
pages require team confirmation. Content, redirects, and discovery routes must
remain consistent.

The [contributor workflow](CONTRIBUTING.md) uses PRs.
Maintainers own merges, secrets, and releases.

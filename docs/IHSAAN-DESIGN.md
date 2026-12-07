---
version: "alpha"
name: "IHSAAN"
description: "IHSAAN brand colours, Poppins typography, and public website component rules."
colors:
  primary: "#0A3463"
  text: "#000000"
  purple: "#65408A"
  light-blue: "#4C78B8"
  white: "#FFFFFF"
typography:
  display:
    fontFamily: "Poppins"
    fontSize: "34px"
    fontWeight: 800
  heading:
    fontFamily: "Poppins"
    fontSize: "20px"
    fontWeight: 700
  body:
    fontFamily: "Poppins"
    fontSize: "13px"
    fontWeight: 400
  body-medium:
    fontFamily: "Poppins"
    fontSize: "13px"
    fontWeight: 500
components:
  brand-panel:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
  light-panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.text}"
  purple-panel:
    backgroundColor: "{colors.purple}"
    textColor: "{colors.white}"
  light-blue-panel:
    backgroundColor: "{colors.light-blue}"
    textColor: "{colors.text}"
  primary-action:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
---

# IHSAAN design reference

Source: the supplied 10-page IHSAAN Brand Guidelines, September 2026.
Sections 1 to 8 distinguish source rules from product interpretations.
Section 9 describes the public website and overrides the UI interpretations in
sections 5 to 7. Website additions are not approved core brand standards.

## 1. Brand character

The brand guide uses white or IHSAAN Blue backgrounds, left-aligned content,
bold Poppins headings, thin blue rules, small uppercase labels, and open space.
The guide has little ornament and no visible shadows.

The logo combines a mountain with a winding path or river.
It is a brand identifier, not a repeated decoration.
Purple and light blue support the primary IHSAAN Blue.

## 2. Brand colours

The palette has these values:

| Colour | Hex | RGB | CMYK | Role |
| --- | --- | --- | --- | --- |
| IHSAAN Blue | `#0A3463` | `10, 52, 99` | `90, 47, 0, 61` | Primary colour, headings, rules, actions, and brand panels. |
| IHSAAN Purple | `#65408A` | `101, 64, 138` | `27, 54, 0, 46` | Supporting accent and secondary emphasis. |
| IHSAAN Light Blue | `#4C78B8` | `76, 120, 184` | `59, 35, 0, 28` | Supporting accent and lighter sections. |
| Black | `#000000` | `0, 0, 0` | `0, 0, 0, 100` | Text colour named on page 10 of the source. |
| White | `#FFFFFF` | Standard white | Not specified | Backgrounds, text, and logos on IHSAAN Blue. |

### Unresolved text-colour conflict

Page 10 defines Black `#000000` for text. Page 8 prohibits plain black on white.
The machine-readable token above follows page 10's explicit palette value.
The brand owner still needs to resolve the contradiction.
The conflict is not an approved exception.

### Source colour pairings

The guide permits these pairings, subject to the text-colour conflict:

- IHSAAN Blue with white text or the white logo.
- White with IHSAAN Blue headings or logo and black body text.
- IHSAAN Purple with white text.
- IHSAAN Light Blue with black text.
- A light background with the Nearly Black mountain mark.

The guide provides no numeric value for the Nearly Black logo variant.

### Contrast reference

These ratios derive from the supplied hex values:

| Foreground and background | Contrast | WCAG result |
| --- | ---: | --- |
| White on IHSAAN Blue | `12.47:1` | AAA for normal text. |
| White on IHSAAN Purple | `7.91:1` | AAA for normal text. |
| White on IHSAAN Light Blue | `4.48:1` | Below AA for normal text. Suitable only for large text. |
| Black on white | `21.00:1` | AAA for normal text. |
| Black on IHSAAN Light Blue | `4.69:1` | AA for normal text. |
| Black on IHSAAN Purple | `2.65:1` | Below AA. White is the text pairing on purple. |
| IHSAAN Blue on IHSAAN Light Blue | `2.78:1` | Below AA. Not a text pairing. |
| IHSAAN Blue on IHSAAN Purple | `1.58:1` | Below AA. Not a text pairing. |

The source defines no success, warning, error, or information colours.
Such colours are product additions, not source values.
Their use requires a product need and less visual emphasis than IHSAAN Blue.

## 3. Typography

Poppins is the brand typeface. The source presents Regular, Medium, and Bold
and specifies ExtraBold for primary headings.
The web font stack is:

```css
font-family: "Poppins", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

The source defines this hierarchy:

| Role | Size | Weight |
| --- | ---: | ---: |
| Primary heading | `34px` | ExtraBold `800` |
| Subheading | `20px` | Bold `700` |
| Body | Maximum `13px` | Regular `400` |
| Supporting emphasis | `13px` | Medium `500` |

The source prohibits bold body copy and body sizes above `13px` in brand
compositions. Accessibility-sensitive product interfaces can use larger body
text while retaining Poppins Regular and the hierarchy.

Headings are compact and heavier than body text.
Explanatory copy uses sentence case.
Short navigation labels, section labels, and metadata can use uppercase.
The source defines no line heights or letter spacing.
Legibility, rather than extreme spacing, determines those product choices.

## 4. Logo rules

The complete wordmark is the default identifier.
Its custom letterforms are artwork, not text recreated with Poppins or another
font. The mountain symbol is part of the wordmark.

The guide approves three mountain-mark variants:

- IHSAAN Blue on a light background.
- White on IHSAAN Blue.
- Nearly Black on a light background, without a supplied hex value.

The logo remains complete, opaque, correctly coloured, and undistorted.
The guide prohibits stretching, compression, skewing, warping, opacity changes,
unapproved colours, and cropping.

The source supplies no clear-space measurements, minimum size, monochrome print
specification, or downloadable asset set. Exact values for those gaps are not
official brand rules.

## 5. UI interpretations of the brand guide

The source is a brand guide, not a UI specification.
These interpretations describe brand-led product work.
Section 9 replaces them for this public website.

| Element | Interpretation |
| --- | --- |
| Primary action | IHSAAN Blue fill, white Poppins Bold or Medium text. |
| Secondary action | White fill, IHSAAN Blue text, thin blue border. |
| Accent action | Occasional purple fill with white text. Blue remains the dominant action. |
| Containers | White backgrounds, open space, thin blue dividers, and occasional purple or light-blue accents. |
| Brand panel | Occasional full IHSAAN Blue panel for an introduction, action, or section change. |
| Navigation | White or IHSAAN Blue background, complete wordmark, short Poppins Medium or Bold labels. |
| Active navigation | IHSAAN Blue, an underline, or a filled treatment. |
| Inputs | White fields and the defined text token, subject to the source conflict. Blue indicates focus and selection. |
| Labels | Short and visually stronger than helper text. |

These interpretations exclude dense card grids, decorative frames, glass
effects, gradients, glow, and heavy shadows. The source defines no corner radius.
A product's selected radius remains consistent within that product.
Accessible error and success colours require separate product definitions.

## 6. Layout interpretations

The source uses a left-aligned editorial layout with thin horizontal rules.
Headings and logos have open space around them.
Secondary labels remain smaller than the main heading or content group.

Responsive layouts preserve the hierarchy and stack content before columns
become cramped. The full wordmark remains uncropped.
The mountain mark replaces it only when the full wordmark cannot fit.
Touch targets follow platform accessibility guidance, not a measurement from
the source guide.

## 7. Stitch generation reference

These descriptions summarize the brand interpretations, not the public website:

| Aspect | Reference description |
| --- | --- |
| Palette | IHSAAN Blue `#0A3463`, purple `#65408A`, light blue `#4C78B8`, black `#000000`, and white `#FFFFFF`. |
| Type | Poppins, compact ExtraBold headings, and Regular body copy. |
| Structure | Left alignment, thin navy rules, open space, and flat backgrounds. |
| Brand landing page | White background, full blue wordmark, a 34px heading, 13px body copy, thin rules, and one navy action. |
| Information dashboard | White backgrounds, compact navy navigation, left alignment, and blue controls with supporting accents. |
| Campaign panel | Full-width IHSAAN Blue, white ExtraBold heading and copy, the approved white mountain mark, and a white action. |

Neon, glossy, glass-like, playful, or heavily decorated treatments are outside
these interpretations. Additional colours, tints, and gradients require an
explicit product need. The unapproved cream and nearly-black values from the
2025 palette are not new brand tokens.

## 8. Source limits

The supplied guide defines logo variants, logo misuse rules, Poppins weights,
three core type sizes, and named palette colours.
It does not define spacing tokens, grid dimensions, breakpoints, corner radii,
shadows, motion, icons, photography, illustrations, minimum logo size, or logo
clear space.

Product additions remain separate from the source rules.
They require brand-owner approval before they become core brand standards.
The unresolved black-on-white conflict remains visible rather than becoming
an invented official rule.

## 9. Public website design

`src/app/page.tsx` is the reference implementation for public pages.
The website retains Poppins, the brand palette, and logo rules from sections
2 to 4. This section replaces the UI interpretations in sections 5 to 7.
Section 9.11 records departures that still need brand-owner approval.

### 9.1 Page structure

The public website uses photographs in inset, rounded frames, large headings,
thin rules, and scroll-driven motion. Off-white sections alternate with dark
photo frames. Copy over photographs is cream on a navy shade.
Lavender appears in small accents, such as the full stop in a hero title.
Photo shades have no purple wash.

An owner decision dated 14 October 2026 separates this style from the member
portal at `portal.ihsaan.network`.
Public pages exclude flat brand-colour panels, raised text boxes,
boxed lists, dashboard stat tiles, and card-like tables.

New public work has no eyebrows. An eyebrow is a small, uppercase or tracked
label set above a heading, with or without a dot. Do not add `Eyebrow` or copy
its styling. A title is either the heading itself or `sr-only` when a statement
carries the section. The `Eyebrow` uses already in the footer and
`EventList` are legacy. Remove them when you next change those surfaces.
The member portal's purple, white, and sky motif panels do not belong here.

Sections have no subtitles. A section header is the title and, when the section
has one, its call to action. Do not add a lead, aside, or description to a
header. Photo heroes and photo bands keep their intro line. Every photo hero
has both a title and an intro line.

Text lists sit directly on the page background under thin rules.
An item without its own photograph can share a section with one `PhotoFrame`.

### 9.2 Colour tokens

`src/app/globals.css` defines the tokens. Components use those tokens, not
additional hex values.
`data-theme="light"` or `data-theme="dark"` on `<html>` selects these values:

| Tailwind class | Light | Dark | Role |
| --- | --- | --- | --- |
| `bg-page` | `#f6f4f0` | `#061629` | Page and section background. |
| `bg-surface` | `#ffffff` | `#0b2240` | Reserved. Public pages exclude raised text boxes. |
| `bg-surface-2` | `#ece7f2` | `#142c52` | Second raised tone. |
| `text-ink` | `#0a1a33` | `#f4f1ea` | Text and lines. |
| `bg-accent` | `#65408a` | `#e1d7eb` | Small active states, such as the open FAQ button and skip link. |
| `text-accent-ink` | `#ffffff` | `#061629` | Text on `accent`. |

Fixed tokens keep photographs consistent in both themes:

| Token | Value | Role |
| --- | --- | --- |
| `night` | `#061629` | Photo shade and dark overlays. |
| `night-2` | `#0b2240` | Frame background while a photograph loads. |
| `cream` | `#f4f1ea` | Copy on photographs. |
| `ihsaan-lavender` | `#e1d7eb` | Hero full stops and the dark-theme rule accent. |
| `ihsaan-sky` | `#4c76af` | Reserved member-portal motif C value, not used on public pages. |

`ihsaan-blue`, `ihsaan-purple`, and `ihsaan-light-blue` retain their brand roles.

`ihsaan-light-blue` (`#4c78b8`) is the colour of data and diagram marks on the page
background, in both themes: ring-chart arcs and
the full stop in a statement heading. It needs no `dark:` variant. Public pages do
not use `ihsaan-purple` for these marks.

Opacity classes derive muted tones from `ink` on the page or `cream` on photos:

| Class | Use |
| --- | --- |
| `text-ink` | Titles, labels, and links. |
| `text-ink/75` | Articles and legal copy. |
| `text-ink/70` | Leads and card copy. |
| `text-ink/65` | Metadata and fine print. The lowest readable-text step. |
| `text-ink/45` and lower | Decoration, including list numerals. |
| `border-ink/10` | Row dividers. |
| `bg-ink/15` | Thin dividers. |
| `ring-ink/25` | Ghost-button outline. |
| `ring-ink/5` | Partner-logo tile outline. |
| `text-cream/70` to `text-cream/90` | Intro and card copy over a photo shade. |
| `text-cream/20` | Large decorative numerals. |

Brand-coloured elements need `dark:` variants.
The theme tokens handle the other colour changes.

### 9.3 Type scale

All website text uses Poppins. Headings are heavy and tightly spaced.
Labels are small, bold, uppercase, and widely spaced. Body copy is Regular.

| Role | Classes or size | Component or use |
| --- | --- | --- |
| Frame title | `.hero-title-editorial`, `font-extrabold`, `leading-[1.08]`, `tracking-[-0.03em]`, `text-cream`, `clamp(2.25rem, 4.4vw, 4rem)` | `PhotoHero`. |
| Statement | `text-[2rem] sm:text-6xl lg:text-[4.5rem]` with `displayClass` | Home and About vision. |
| Closing title | `text-[2.4rem] leading-[1.05] sm:text-6xl lg:text-[4.5rem]` with `displayClass` | `ClosingCta`. |
| Text-hero title | `text-[2.4rem] leading-[1.05] sm:text-6xl` with `displayClass` | A page without a photo hero. |
| Section title | `text-[2rem] leading-[1.05] sm:text-5xl` with `displayClass` | `SectionHeading`, `SectionTitle`. |
| Subheading | `text-[1.75rem] leading-[1.1] sm:text-4xl` with `displayClass` | Titles under a section title: past events, calendar month, volunteer role rows, a lone featured event or article, and article subheadings. |
| Photo-card title | `text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-cream` | Photo cards. |
| Editorial-list title | `text-2xl sm:text-3xl leading-tight font-medium tracking-[-0.03em] text-ink`, up to `sm:text-[2.6rem]` for short names | Text list rows. |
| Reading copy | `text-[15px] leading-7` | Paragraphs and card bodies. |
| Short copy | `text-sm leading-6` | Hero intros and photo-card copy. |
| Fine print | `text-[13px] leading-6 text-ink/65` | Notes and disclaimers. |
| Label above a heading (legacy) | `text-[11px] font-bold tracking-[0.18em] uppercase` | `Eyebrow`. Do not use in new work (section 9.1). |
| Button label | `text-[12px] font-bold tracking-[0.14em] uppercase` | `ButtonLink`. |
| Decorative numeral | `text-[5.5rem] sm:text-[7.5rem] font-extrabold tracking-[-0.06em] text-cream/20` | Numbered photo cards. |

`displayClass` in `src/components/ui.tsx` is
`font-extrabold tracking-[-0.035em] text-ink`.
Large headings on the page background use it.
Below 40rem, `.hero-title-editorial` uses `min(3.5rem, 14vw)`.
At 64rem and above, `PhotoHero` adds `.hero-title-photo` with
`clamp(3.5rem, 5vw, 5.5rem)`.
Its intro also differs from the short-copy row: 15px by default, `text-sm` at
`sm`, and 17px with `lg:leading-7` at `lg`.
Titles use sentence case. Short frame titles end with a full stop.
`PhotoHero` colours each full stop lavender and breaks the line after it.
A `\n` in its title also breaks the line.

### 9.4 Layout and spacing

`Container` uses `max-w-7xl px-5 sm:px-10`.
Reading columns use `max-w-3xl` inside it. There is no second page-level width.
Frames sit outside `Container` in a `p-2 sm:p-3` gutter.
Their copy uses `px-5 sm:px-10 lg:px-12` and sits at the bottom left.
On `lg` screens, the intro and actions share a row below the title.
The intro stays left, and the actions sit right.

The home page sets the spacing for every page. Wrap the sections between the
hero and the closing action in `<div className="page-flow">`. `globals.css` then
sets one gap between sections, `--section-gap`: 72px on phones and 104px from 40rem. Sections add
no vertical padding of their own.

| Block | Spacing |
| --- | --- |
| Section, statement, or media wall in `.page-flow` | The one section gap. |
| Photo frame inside `.page-flow` | Add `.flow-frame` to its wrapper. |
| Pinned sequence | The pinned stage carries the gap. |
| Page without a photo hero | `py-section`. The event page keeps a shorter top for its back link. |
| Heading to content | `mt-10`. |

The radius scale is:

| Radius | Use |
| --- | --- |
| `rounded-[28px]` | Frames and tall photo cards. |
| `rounded-[22px]` | Grid photo cards and gallery tiles. |
| `rounded-2xl` | Small tiles. |
| `rounded-xl` | Buttons and navigation items. |
| `rounded-full` | Badges and circular controls. |

Photo-card grids use `gap-4`.
They start at one column, become `sm:grid-cols-2` or `md:grid-cols-2`, and reach
`lg:grid-cols-3`. Two-part layouts stack on phones and use these wide-screen grids:

- `lg:grid-cols-[0.8fr_1.2fr]` in `FaqSection`.
- `lg:grid-cols-[1.2fr_1fr]` when the right column contains unboxed statistics.
- `lg:grid-cols-[0.8fr_1fr]` for a photograph beside an editorial list.

Text and blocks are left aligned, except the centred closing action. Frame actions and section-header actions can
move right on wide screens.

### 9.5 Components and patterns

These components and source patterns define the public pages:

| Component or pattern | Source | Contract |
| --- | --- | --- |
| Photo hero | `PhotoHero` in `src/components/ui.tsx` | Opens most pages. `tall` is for home only. A short title, optional one- or two-sentence `intro`, and at most two action children. |
| Text hero | `LegalPage` | Opens a page without its own photo. Left-aligned `h1`, a 15px lead at `text-ink/70`, and at most one action. Breadcrumbs, `Eyebrow`, and metadata are optional. |
| Statement | `ScrollWords` in `src/components/motion.tsx` | One promise sentence inside an `h2`, at most once per page. `keyPhrases` keep their words at full strength with a `ihsaan-light-blue` underline (`.vision-key`) and settle the rest at 80%. |
| Section heading | `SectionHeading` in `src/components/ui.tsx` | Full-width title with an optional call to action in `action`. No subtitle. Section-level links such as All events sit here, not under the content. Below `md` the action moves under the section's content as a full-width button (`SectionFooterAction`), and the events view tabs take the row under the title. The action can also be round previous and next buttons, as in `InvolvementCarousel`. |
| Section title | `SectionTitle` in `src/components/ui.tsx` | Narrow-column title or title inside a `data-reveal` wrapper. Only a call to action may sit under it as part of the header. |
| Photo card | `InvolvementCarousel`, `OfferSlide`, programme cards | An item with its own photo. Filled image, `from-night/95 via-night/60 to-night/10` shade, top-right numeral, cream title, and `white` button. `InvolvementCarousel` sets its titles at 30px up to `lg`, 32px at `lg` and 36px from `xl`, so the seven names fit their cards. |
| Editorial list | `TeamChapter`, programme highlights, `/start`, `EventList` in `src/components/event-list.tsx` | Unboxed rows with `border-t` on the list, `border-b` on each row, `border-ink/10`, and staggered `data-reveal`. Optional `text-ink/45` numerals. |
| Photo frame | `PhotoFrame` in `src/components/ui.tsx` | A tall photo beside an editorial list in a `lg:grid-cols-[0.8fr_1fr]` split. `sticky` keeps the photo visible beside a long list. |
| Statement with opening frame | `PurposeChapter` in `src/components/story.tsx` | A statement followed by a full-width `.story-slit` photo frame with cream copy. The vision's key phrases (`VISION_KEY_PHRASES`) keep full strength and draw a `.vision-key` underline after they come into focus. |
| Volunteer carousel | `VolunteerOpenings large` | The home page roles. Below `md`, one outlined `rounded-[22px]` role at a time, changed by previous and next buttons with a position count. No swiping. From `md`, ruled rows. The home Articles and Blogs sections follow the same pattern below `sm` (`PostCarousel`), and `InvolvementCarousel` is a scroll-snap row of photo cards with previous and next buttons in the section header. |
| FAQ | `FaqSection` in `src/components/sections.tsx` | Expandable `details` rows under thin rules. |
| Pinned sequence | `ProgrammesCarousel`, `MapChapter` | A section whose content changes while it stays in view during scroll. At most one per page. |
| Ring chart | `RingChart` in `src/components/challenge-answer.tsx` | A share out of 100 as a ring from 12 o'clock. Used only where the figure is a share of a whole. The arc uses `ihsaan-light-blue` and the track uses `stroke-ink/10`. The centre shows the figure, and `aria-label` carries every value. Arcs sweep in once the item reveals and show complete without motion. |
| Path and answer | `ChallengeAnswer` in `src/components/challenge-answer.tsx` | Three plain `text-8xl` figures in `ihsaan-light-blue` (`GapFigure`), each with its claim, comparison note, and source, then the Social Mobility Commission quote in display type. Then the answer as a closing gap: three programme photo tiles (conferences, internships, mentorship) in `rounded-[22px]` frames with the photo-card shade, a cream title and a proof figure each. On wide screens the photo windows start small and spread apart, then open out into one tight row as you scroll, so the gap between them closes. Only the window changes size, never the text, so type stays crisp. Stacked on phones. The row is already closed without motion. No framing band, line or action button. |
| Media wall | `GalleryParallax`, `PartnersSection`, `HackathonPartners` | Photo or logo groups. Partner logos keep their colour in light mode. In dark mode, they rest at 65% opacity in grayscale and reach full opacity on hover. Logos with transparent backgrounds turn white on hover. `PartnersSection` is the exception: in dark mode its logos stay in colour on the page background, and each dark-inked mark swaps to a file in `public/partners/dark/` (`darkSrc`) that lightens only the dark ink. |
| Photo band | `PhotoBand` in `src/components/sections.tsx` | A photo frame within the page. Not for closing actions. |
| Closing action | `ClosingCta` in `src/components/sections.tsx` | The last section of a page, on the page background with no divider above it: a big title in the closing-title size, written for that page's content, then the same two centred buttons on every page: Explore programmes (`ghost`) on the left and Get started (`accent`) on the right. On `/start`, Get started opens portal sign-up. No photo, subtitle or other copy. |

Photo-backed content uses a photo hero when an image is available.
Components keep their shared styling rather than receiving a page-specific design.

### 9.6 Buttons and links

`ButtonLink` styles navigation actions.
`external` applies to off-site and `mailto:` links.
Labels are short and uppercase, with no arrows or icons.
Non-link controls share `buttonClassName` from `src/components/ui.tsx`.

| Tone | Use |
| --- | --- |
| `accent` | Default primary action on the page background. Dark blue in light mode, white with navy text in dark mode. |
| `light-outline` | Secondary action in a photo frame or band. |
| `white` | Primary action in a photo hero, dark photo card, or photo band. |
| `ghost` | Secondary action on the page background. |
| `solid` | Standalone action in a text column. |

Action groups contain at most two buttons, primary first, in a
`flex flex-wrap gap-3` row. Every button, including the header and FAQ buttons, uses the default size. `size="compact"` exists but no page uses it.
Inline links use `font-medium text-ink underline underline-offset-4`.
List links can use `hover:underline` instead of a permanent underline.

### 9.7 Motion and fallback behavior

Motion is slow and optional. Every effect has a static fallback.
The implementation uses these patterns:

| Pattern | Behavior |
| --- | --- |
| Entrance | `data-reveal` lets `RevealObserver` fade and lift content on entry. Siblings use `style={revealDelay(index % 3)}`. |
| Shared photo hover | `PhotoFrame` and the shared offer cards scale images to 110% over 1200ms with `ease-out`. |
| Card hover | Cards can lift by `-translate-y-1` to `-translate-y-1.5`. |
| Button hover | Buttons lift by 1px over 200ms, with no shadow or colour change. Pressing scales to 98%. |
| Scroll-driven motion | `.parallax-zoom`, `.parallax-column`, and `hero-*` use CSS scroll timelines under `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`. |

The motion contract has these constraints:

- Content renders without JavaScript. Hidden reveal states apply only under `.js`.
- Under `prefers-reduced-motion: reduce`, content shows the end state.
- Looped video and marquees have pause controls under WCAG 2.2.2.
- The IHSAAN wordmark can wipe or move at constant opacity.
- Invisible content cannot receive keyboard focus.

### 9.8 Light and dark themes

The theme follows the system setting, live. The layout's pre-paint script
(`src/lib/theme.ts`) sets it. `ThemeToggle` in the footer overrides it for 12
hours, then the theme follows the system again.
Theme tokens update page colours. Frames and photo copy keep their fixed tones.
Brand-coloured elements have dark variants, including the white `accent`
button. Public pages support both themes.

### 9.9 Page patterns

Pages combine the components in section 9.5.
A photo frame normally opens a page. Text sections follow, then the closing action.
Reading pages and conversion pages have the exceptions below.

| Page type | Examples | Pattern |
| --- | --- | --- |
| Landing | `/` | Tall photo hero with two actions, the vision statement, `ProgrammesCarousel`, `InvolvementCarousel` ("Find your place"), events (large posters on the page background, or a poster calendar), wide volunteer role rows, articles and blogs as large cover cards, FAQ, contact form, closing action. |
| Writing | `/resources` | Photo hero, then articles and blogs as large cover cards, each under a section title, closing action. A kind with nothing published is left out. |
| Index | `/about`, `/programmes`, `/support`, `/gallery` | Photo hero, section heading, photo cards or an editorial list beside a sticky photo, optional supporting section, closing action. |
| Detail | `/programmes/[slug]` | Photo hero, split introduction with optional unboxed statistics, highlights beside a photo, optional events, optional named examples as an unboxed list, optional quotes with an optional round portrait, related links, closing action. A programme page owns its quotes: `/impact` links to the page instead of repeating them. |
| Story | `/our-story` | Photo hero, challenge figures and quote then answer steps, "We are IHSAAN", vision statement, mission over an opening photo frame, photo cards, values photo band, partner logo wall, pinned map, team list beside a photo, gallery media wall, closing action. |
| Conversion | `/start`, `/contact` | Photo hero, unboxed contact columns or next steps beside a photo, short closing line or closing action. No repeated home audience switcher, FAQ, partners, or closing photo band. |
| Article | `/resources/[slug]` | Photo hero when a photo exists, otherwise text hero. A `max-w-3xl` column with 15px `text-ink/75` copy, optional `Eyebrow`, metadata, lead, contents, author sections, and closing action. Rules use `border-ink/10`. |
| Event | `/events/[key]` | Back link, whole square poster beside the title, date, place and price rows, a ruled registration block with one portal sign-up action, the description, and the presenter line. No photo hero or closing action. |
| Utility | `/privacy`, `/terms` | `LegalPage`, text hero with date, and `max-w-3xl` ruled sections. No closing action. |
| Error | 404 | `PhotoHero` with `lcp={false}` and two actions. No extra sections. |

### 9.10 Page acceptance criteria

Public pages meet these criteria:

- One `h1`, in a `PhotoHero` or text hero.
- Section titles from `SectionHeading`, `SectionTitle`, or `displayClass`, using
  the sizes in section 9.3.
- Colours from section 9.2 and fixed tones over photos.
- Radii from section 9.4.
- Button-styled links from `ButtonLink`, with tones from section 9.6.
- Content reveals and new motion that meet section 9.7.
- A `ClosingCta` with a page-specific title on pages that direct visitors onward.
  A conversion page can use its short closing line instead.
- No horizontal scroll at 390px or 1440px, in either theme or with reduced motion.
- No member-portal motif panels, raised text cards, or boxed lists.
- No eyebrows above headings and no section subtitles (section 9.1).
- The owner preferences in section 9.13.

### 9.11 Departures from the brand guide

These website choices require brand-owner sign-off before becoming core standards:

| Choice | Difference from the source |
| --- | --- |
| Body size | Reading copy is 15px and short copy is 14px, above the 13px maximum. The accessibility exception is recorded in section 3. |
| Heading size | Wide-screen headings exceed 34px. |
| Page colours | The page uses off-white `#f6f4f0` and a navy dark theme with cream text, rather than pure white. The cream resembles the superseded 2025 palette. |
| Gradients and shadows | Navy photo gradients are a website addition. No resting shadows or blurred colour backgrounds sit behind sections. |

### 9.12 Recorded implementation differences

As recorded in October 2026, `LegalPage` is the only text hero. A shared
text-hero component does not yet define it.

### 9.13 Owner preferences

The owner set these on 4 December 2026. Keep them unless the owner changes them.

| Topic | Preference |
| --- | --- |
| Audience | The home page is a hub for Muslim students who want career advice and opportunities. Order it by what a student needs. |
| Hero transition | The page must not jump from the hero straight into events. "Explore what we offer" comes between them. |
| Programme section | Titled "Explore what we offer", with "All programmes" as its only action. No "View events" button. |
| Naming | Section titles are clear and concise. Use "Events", not "What's on". The home contact form follows the FAQ and is titled "Still have questions?". |
| Title sizes | One section title size on every section: 32px on phones, 48px from 40rem. The closing action title is the exception (section 9.3). Subheadings are 28px and 36px (section 9.3). |
| Density | Pages must not feel empty. Tighten spacing first. Do not add decoration or filler text, or enlarge headings, to fill space. Keep list rows compact and a lone featured event modest (24rem poster on wide screens). |
| Section spacing | The gap between sections is consistent: 72px on phones, 104px from 40rem (section 9.4). 40px to 80px felt cramped. |
| Section headers | Title and call to action only. Section subtitles are banned (section 9.1). |
| FAQ | The section header is the title only, with no call to action. Individual answers can keep their own links. |
| Volunteer rows | "View description" sits on the left and "Apply" on the right. |
| Sticky titles | On large screens, the FAQ title and the home "Still have questions?" title stay in view beside their content. |
| Focus boxes | Focus outlines and focus rings are banned. Do not add them. Tabs show the selected view with the underline only. Older focus styles elsewhere remain until removed. |

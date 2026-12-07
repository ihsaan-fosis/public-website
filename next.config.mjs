import { LEGACY_PAGES } from "./src/content/legacy-routes.mjs";

/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== "production";
// Cloudflare Turnstile (contact form) loads a script, an iframe and verifies over XHR from this origin.
const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";
// The volunteer application form uploads its CV and portfolio straight to Convex file storage.
const CONVEX_ORIGIN = "https://*.convex.cloud";
// Portfolio sites show a live preview of this site in an iframe. No other origin may frame it.
const FRAME_ANCESTORS = [
  "https://mikhailwijanarko.com",
  "https://www.mikhailwijanarko.com",
  "https://meitechnologies.co.uk",
  "https://www.meitechnologies.co.uk",
].join(" ");
// The Hackathons recap can be reached through client navigation from any page.
const YOUTUBE_ORIGIN = "https://www.youtube-nocookie.com";
// The Donate page embeds the LaunchGood checkout.
const LAUNCHGOOD_ORIGIN = "https://www.launchgood.com";

const nextConfig = {
  reactStrictMode: true,
  // Photographs go through next/image; only first-party files under /public/media may be optimised.
  images: {
    localPatterns: [{ pathname: "/media/**", search: "" }],
    qualities: [75, 85],
    // Next's default tops out at 3840, which sends a full-bleed hero at 0.9 MB to any 2x laptop. 2560 stays sharp for a hero.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
  },
  async redirects() {
    return [
      // OpenNext leaves `:path*` unsubstituted when it matches nothing, so the bare root needs its own rule.
      {
        source: "/",
        has: [{ type: "host", value: "www.ihsaan.network" }],
        destination: "https://ihsaan.network/",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.ihsaan.network" }],
        destination: "https://ihsaan.network/:path*",
        permanent: true,
      },
      // Browsers cached the old broken www redirect to this literal path.
      { source: "/\\:path\\*", destination: "/", permanent: true },
      ...LEGACY_PAGES.map(({ page, destination, permanent }) => ({
        source: `/pages/${page}.html`,
        destination,
        permanent,
      })),
      // Hidden until the tracker returns; temporary so its URL can come back.
      { source: "/programmes/opportunities-tracker", destination: "/programmes", permanent: false },
      { source: "/programmes/faithful-talent", destination: "/programmes/summer-internships", permanent: true },
      { source: "/haqqathons", destination: "/programmes/hackathons", permanent: true },
      { source: "/mentoring", destination: "/programmes/mentorship", permanent: true },
      { source: "/ticket", destination: "/start", permanent: true },
      // Resources used to live at /blog, and those addresses are shared and indexed.
      { source: "/blog", destination: "/resources", permanent: true },
      { source: "/blog/:slug", destination: "/resources/:slug", permanent: true },
      // Events moved into the member portal; /start leads there.
      { source: "/events", destination: "/start", permanent: true },
      // Temporary so /get-involved can be reused later without browsers holding a cached redirect.
      { source: "/get-involved", destination: "/start", permanent: false },
    ];
  },
  async headers() {
    // React dev tooling needs eval(); production stays locked down.
    const scriptSrc = isDev
      ? `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${TURNSTILE_ORIGIN}`
      : `script-src 'self' 'unsafe-inline' ${TURNSTILE_ORIGIN}`;
    const upgradeInsecureRequests = isDev ? "" : "upgrade-insecure-requests";

    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              scriptSrc,
              "style-src 'self' 'unsafe-inline'",
              // Blog covers written in the member portal are absolute https addresses on another
              // host, and that backend rejects anything but https, so https covers them without
              // widening this to arbitrary schemes. First-party images still come from 'self'.
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              "media-src 'self'",
              `connect-src 'self' ${TURNSTILE_ORIGIN} ${CONVEX_ORIGIN}`,
              `frame-src ${TURNSTILE_ORIGIN} ${YOUTUBE_ORIGIN} ${LAUNCHGOOD_ORIGIN}`,
              "object-src 'none'",
              "base-uri 'none'",
              "form-action 'self'",
              `frame-ancestors ${FRAME_ANCESTORS}`,
              upgradeInsecureRequests,
            ].filter(Boolean).join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());

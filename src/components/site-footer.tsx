import Link from "next/link";
import type { ReactNode } from "react";
import { ABOUT_PAGES, EVENTS_LINK, GET_INVOLVED, LEGAL_LINKS, NAV_LINKS, SOCIAL_LINKS, TAGLINE } from "@/content/site";
import { ThemeToggle } from "./motion";
import { Wordmark } from "./site-header";
import { Container, Eyebrow } from "./ui";

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <Eyebrow dot={false}>{title}</Eyebrow>
      <ul className="mt-2 grid text-sm text-ink/75 sm:mt-4 sm:gap-y-2.5">{children}</ul>
    </div>
  );
}

const FOOTER_LINKS = new Map([...NAV_LINKS, ...ABOUT_PAGES, EVENTS_LINK, GET_INVOLVED].map((link) => [link.label, link]));

const LINK_GROUPS = [
  { title: "About", labels: ["About", "Our story", "Impact", "Resources", "Gallery"] },
  { title: "Students", labels: ["Programmes", "Events", "Get started"] },
  { title: "Get involved", labels: ["Support us", "Contact"] },
];

const linkClass =
  "flex min-h-11 items-center transition-transform duration-300 hover:translate-x-1 hover:text-ink sm:inline-block sm:min-h-0";

const socialIconClass = "size-5";

function SocialIcon({ label }: { label: string }) {
  if (label === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={socialIconClass} fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (label === "LinkedIn") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={socialIconClass} fill="currentColor">
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.28v1.56h.05c.46-.87 1.57-1.79 3.23-1.79 3.45 0 4.09 2.27 4.09 5.23v6.45zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.23 0z" />
      </svg>
    );
  }

  if (label === "YouTube") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={socialIconClass} fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (label === "TikTok") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={socialIconClass} fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    );
  }

  return <span className="text-sm">{label}</span>;
}

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 pt-14 pb-8 sm:pt-20 sm:pb-10">
      <Container>
        <div className="grid gap-10 pb-14 max-sm:grid-cols-2 sm:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          <div className="max-sm:col-span-2">
            <Wordmark className="h-7 w-auto" />
            <p className="mt-4 text-sm font-semibold text-ink">{TAGLINE}</p>
          </div>
          {LINK_GROUPS.map((group) => (
            <FooterColumn key={group.title} title={group.title}>
              {group.labels.map((label) => {
                const link = FOOTER_LINKS.get(label);
                if (!link) return null;
                return (
                  <li key={link.href}>
                    {link.href.startsWith("/") ? (
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className={linkClass}>
                        {link.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </FooterColumn>
          ))}
          <div>
            <Eyebrow dot={false}>Follow</Eyebrow>
            <ul className="mt-4 flex items-center gap-4 text-sm text-ink/75 max-sm:mt-2 max-sm:grid max-sm:gap-0">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className="inline-flex items-center justify-center gap-3 transition-colors duration-300 hover:text-ink max-sm:min-h-11 max-sm:justify-start"
                  >
                    <SocialIcon label={link.label} />
                    <span className="sm:hidden">{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-xs text-ink/65 max-sm:items-center max-sm:text-center sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} IHSAAN. All rights reserved.{" "}
            <span className="block max-sm:mt-1 sm:inline">
              Made by{" "}
              <Link href="/tech-team" className="font-medium text-ink underline underline-offset-4">
                IHSAAN Tech Team
              </Link>
            </span>
          </p>
          <div className="flex items-center gap-6 max-sm:flex-wrap max-sm:justify-center max-sm:gap-y-0">
            <nav aria-label="Legal" className="flex gap-6">
              {LEGAL_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className="hover:text-ink max-sm:inline-flex max-sm:whitespace-nowrap max-sm:min-h-11 max-sm:items-center">
                  {link.label}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </Container>
    </footer>
  );
}

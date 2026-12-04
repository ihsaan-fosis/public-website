import type { ReactNode } from "react";
import { ClosingCta } from "./sections";
import { Container, displayClass } from "./ui";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <Container id="hero" className="py-section">
        <h1 className={`text-4xl sm:text-6xl ${displayClass}`}>{title}</h1>
        <p className="mt-4 text-sm text-ink/65">Last updated: {updated}</p>
        <div className="mt-10 max-w-3xl divide-y divide-ink/10 border-t border-ink/10 text-[15px] leading-7 text-ink/75 [&_a]:text-ink [&_a]:underline [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:mt-2 [&_p]:mt-3 [&_section]:py-8 [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </Container>
      <ClosingCta title="Ready for your next step?" />
    </>
  );
}

"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Fragment, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { buttonClassName, revealDelay } from "@/components/ui";
import { VolunteerApplicationForm } from "@/components/volunteer-application-form";
import type { VolunteerOpening } from "@/content/volunteer";
import { cn } from "@/lib/utils";

const ROLE_TYPE = "Unpaid volunteer";

/** One grid for the column labels and every row, so the columns line up on wide screens. */
const BOARD_ROW = "lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_16rem] lg:items-center lg:gap-8";

function RowDetail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="flex gap-3 text-[15px] leading-6 text-ink/75 lg:justify-center lg:text-center">
      <span className="w-28 shrink-0 text-ink/65 lg:sr-only">{label}</span>
      <span>{children}</span>
    </span>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-ink/65">{label}</dt>
      <dd className="mt-0.5 font-medium text-ink">{children}</dd>
    </div>
  );
}

function Facts({ opening }: { opening: VolunteerOpening }) {
  return (
    <dl className="grid grid-cols-2 content-start gap-x-4 gap-y-3 text-sm leading-6 lg:sticky lg:top-0 lg:grid-cols-1 lg:self-start">
      <Fact label="Team">{opening.team}</Fact>
      <Fact label="Commitment">{opening.availability}</Fact>
      <Fact label="Location">{opening.location}</Fact>
      <Fact label="Type">{ROLE_TYPE}</Fact>
    </dl>
  );
}

type DescriptionSection = {
  title: string | null;
  /** List for responsibilities and metrics; prose for purpose and free-form copy. */
  kind: "prose" | "list";
  items: string[];
};

const LIST_SECTION_TITLES = new Set(["key responsibilities", "success metrics"]);

function isSectionHeading(block: string) {
  return block.length < 40 && !/[.!?]$/.test(block);
}

/** Turn blank-line plain text into titled sections so responsibilities and metrics can render as lists. */
function parseRoleDescription(description: string): DescriptionSection[] {
  const blocks = description
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  if (blocks.length === 0) return [];

  const sections: DescriptionSection[] = [];
  let current: DescriptionSection = { title: null, kind: "prose", items: [] };

  const push = () => {
    if (current.items.length > 0) sections.push(current);
  };

  for (const block of blocks) {
    if (isSectionHeading(block)) {
      push();
      current = {
        title: block,
        kind: LIST_SECTION_TITLES.has(block.toLowerCase()) ? "list" : "prose",
        items: [],
      };
      continue;
    }
    current.items.push(block);
  }
  push();
  return sections;
}

function RoleDescription({ description }: { description: string }) {
  const sections = parseRoleDescription(description);

  return (
    <div className="space-y-8 text-[15px] leading-7 text-ink/80">
      {sections.map((section, index) => (
        <section key={section.title ?? `intro-${index}`} className="space-y-3">
          {section.title ? (
            <h3 className="text-sm font-semibold tracking-[0.04em] text-ink uppercase">{section.title}</h3>
          ) : null}
          {section.kind === "list" ? (
            <ul className="list-disc space-y-2.5 pl-5 marker:text-ink/40">
              {section.items.map((item) => (
                <li key={item} className="pl-1">
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-3">
              {section.items.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

function OpeningRow({ opening, index, large, active }: { opening: VolunteerOpening; index: number; large: boolean; active: boolean }) {
  const [applying, setApplying] = useState(false);
  const [describing, setDescribing] = useState(false);
  const hasDescription = Boolean(opening.description?.trim());

  return (
    // `className` must not change with `active`: React would drop the `is-visible` class that RevealObserver adds.
    <li
      data-reveal
      data-active={active}
      style={revealDelay(index % 3)}
      className={cn("border-ink/10", large ? cn(CAROUSEL_SLIDE, "max-md:data-[active=false]:invisible") : "border-b")}
    >
      {large ? (
        <div className="grid gap-6 py-6 max-md:flex max-md:h-full max-md:flex-col max-md:justify-between max-md:p-5 sm:py-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
          <div className="min-w-0">
            <h3 className="text-2xl leading-[1.1] font-extrabold tracking-[-0.035em] text-balance text-ink md:text-4xl">{opening.title}</h3>
            <p className="mt-4 text-base leading-7 text-ink/65 max-md:text-sm max-md:leading-6">
              <span className="font-medium text-ink max-md:block">{opening.team}</span>
              {[opening.availability, opening.location, ROLE_TYPE].map((detail) => (
                <Fragment key={detail}>
                  {/* The break opportunity sits after the dot, so each detail wraps as one piece. */}
                  <span aria-hidden className="mx-2 text-ink/30 max-md:hidden">
                    ·
                  </span>{" "}
                  <span className="whitespace-nowrap max-md:block">
                    <span className="sr-only">, </span>
                    {detail}
                  </span>
                </Fragment>
              ))}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 max-md:[&_button]:w-full">
            {hasDescription ? (
              <button type="button" onClick={() => setDescribing(true)} className={buttonClassName({ tone: "ghost" })}>
                View description<span className="sr-only">: {opening.title}</span>
              </button>
            ) : null}
            <button type="button" onClick={() => setApplying(true)} className={buttonClassName({ tone: "accent" })}>
              Apply<span className="sr-only">: {opening.title}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className={cn("grid w-full gap-5 py-8", BOARD_ROW)}>
          <span className="min-w-0 lg:text-center">
            <span className="block text-2xl leading-tight font-medium tracking-[-0.03em] text-ink sm:text-3xl">{opening.title}</span>
            <span className="mt-2 block text-sm text-ink/65">{opening.team}</span>
          </span>
          <RowDetail label="Commitment">{opening.availability}</RowDetail>
          <RowDetail label="Location">{opening.location}</RowDetail>
          <span className="flex items-center gap-3 text-[15px] leading-6 text-ink/75 lg:justify-center">
            <span className="w-28 shrink-0 text-ink/65 lg:sr-only">Type</span>
            <span className="rounded-full border border-ink/25 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-ink uppercase">
              {ROLE_TYPE}
            </span>
          </span>
          <span className="flex flex-wrap items-center gap-2 lg:justify-end">
            {hasDescription ? (
              <button type="button" onClick={() => setDescribing(true)} className={buttonClassName({ tone: "ghost", size: "compact" })}>
                View description
              </button>
            ) : null}
            <button type="button" onClick={() => setApplying(true)} className={buttonClassName({ tone: "accent", size: "compact" })}>
              Apply
            </button>
          </span>
        </div>
      )}

      <Dialog open={describing} onOpenChange={setDescribing}>
        <DialogContent className="max-h-[min(44rem,calc(100dvh-2rem))] max-w-4xl">
          <DialogHeader className="shrink-0 border-b border-ink/10 px-6 py-4 pr-14">
            <DialogTitle>{opening.title}</DialogTitle>
            <DialogDescription>About this role. All positions are unpaid.</DialogDescription>
          </DialogHeader>
          <div className="grid min-h-0 gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
            <Facts opening={opening} />
            <div className="min-w-0 space-y-8">
              {opening.description ? <RoleDescription description={opening.description} /> : null}
              <div className="border-t border-ink/10 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setDescribing(false);
                    setApplying(true);
                  }}
                  className={buttonClassName({ tone: "accent" })}
                >
                  Apply for this role
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={applying} onOpenChange={setApplying}>
        <DialogContent className="max-h-[min(44rem,calc(100dvh-2rem))] max-w-5xl">
          <DialogHeader className="shrink-0 border-b border-ink/10 px-6 py-4 pr-14">
            <DialogTitle>{opening.title}</DialogTitle>
            <DialogDescription>Complete the form to apply for this role. All positions are unpaid.</DialogDescription>
          </DialogHeader>
          <div className="grid min-h-0 gap-6 overflow-y-auto px-6 py-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
            <Facts opening={opening} />
            <VolunteerApplicationForm roleSlug={opening.slug} />
          </div>
        </DialogContent>
      </Dialog>
    </li>
  );
}

/** Below `md` the large rows stack in one cell, so the carousel keeps the height of the tallest role as it changes. */
const CAROUSEL_SLIDE = "max-md:rounded-[22px] max-md:border max-md:[grid-area:1/1] md:border-b";
const CAROUSEL_BUTTON =
  "inline-flex size-12 items-center justify-center rounded-full text-ink ring-1 ring-ink/25 transition-transform active:scale-95";

/** `large` sets each role as an oversized row for the home page; otherwise the openings are a column board. */
export function VolunteerOpenings({ openings, large = false }: { openings: readonly VolunteerOpening[]; large?: boolean }) {
  const [shown, setShown] = useState(0);
  const step = (delta: number) => setShown((current) => (current + delta + openings.length) % openings.length);

  if (openings.length === 0) {
    return (
      <p data-reveal className="mt-10 max-w-xl border-t border-ink/10 pt-8 text-[15px] leading-7 text-ink/70">
        No volunteer roles are open right now. Check back soon.
      </p>
    );
  }

  return (
    <div className="mt-10">
      {large ? null : (
        <div
          aria-hidden
          className={cn(
            "hidden border-y border-ink/10 py-3 text-[11px] font-bold tracking-[0.14em] text-ink/65 uppercase",
            BOARD_ROW,
          )}
        >
          <span className="text-center">Role</span>
          <span className="text-center">Commitment</span>
          <span className="text-center">Location</span>
          <span className="text-center">Type</span>
          <span />
        </div>
      )}

      <ul
        aria-label="Open volunteer roles"
        className={cn("border-ink/10", large ? "max-md:grid md:border-t" : "max-lg:border-t")}
      >
        {openings.map((opening, index) => (
          <OpeningRow key={opening.slug} opening={opening} index={index} large={large} active={index === shown % openings.length} />
        ))}
      </ul>
      {large && openings.length > 1 ? (
        <div className="mt-5 flex items-center justify-between md:hidden">
          <button type="button" aria-label="Previous role" className={CAROUSEL_BUTTON} onClick={() => step(-1)}>
            <ChevronLeft aria-hidden className="size-6" />
          </button>
          <p aria-live="polite" className="text-sm font-medium text-ink/65 tabular-nums">
            <span className="sr-only">Role </span>
            {(shown % openings.length) + 1} of {openings.length}
          </p>
          <button type="button" aria-label="Next role" className={CAROUSEL_BUTTON} onClick={() => step(1)}>
            <ChevronRight aria-hidden className="size-6" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

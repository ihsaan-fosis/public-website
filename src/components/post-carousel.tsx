"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { revealDelay, STEP_BUTTON_CLASS } from "@/components/ui";

/**
 * The card grid from `sm` up. Below `sm` the cards share one grid cell, so the list keeps the height of the
 * tallest card, and the previous and next buttons choose which one shows.
 */
export function PostCarousel({
  label,
  noun,
  items,
}: {
  label: string;
  /** Singular name for the position count and button labels, such as "article". */
  noun: string;
  items: readonly { key: string; card: ReactNode }[];
}) {
  const [shown, setShown] = useState(0);
  const step = (delta: number) => setShown((current) => (current + delta + items.length) % items.length);

  return (
    <>
      <ul aria-label={label} className="grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ key, card }, index) => (
          <li
            key={key}
            data-reveal
            data-active={index === shown}
            style={revealDelay(index % 3)}
            // `className` must not change with `active`: React would drop the `is-visible` class that RevealObserver adds.
            className="min-w-0 [.js_&]:max-sm:[grid-area:1/1] [.js_&]:max-sm:data-[active=false]:invisible"
          >
            {card}
          </li>
        ))}
      </ul>
      {items.length > 1 ? (
        <div className="mt-5 hidden items-center justify-between [.js_&]:flex sm:hidden [.js_&]:sm:hidden">
          <button type="button" aria-label={`Previous ${noun}`} className={STEP_BUTTON_CLASS} onClick={() => step(-1)}>
            <ChevronLeft aria-hidden className="size-6" />
          </button>
          <p aria-live="polite" aria-atomic="true" className="text-sm font-medium text-ink/65 tabular-nums">
            <span className="sr-only">{`${noun[0].toUpperCase()}${noun.slice(1)} `}</span>
            {shown + 1} of {items.length}
          </p>
          <button type="button" aria-label={`Next ${noun}`} className={STEP_BUTTON_CLASS} onClick={() => step(1)}>
            <ChevronRight aria-hidden className="size-6" />
          </button>
        </div>
      ) : null}
    </>
  );
}

"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FocusEvent } from "react";
import { ButtonLink, Section, SectionHeading, STEP_BUTTON_CLASS } from "@/components/ui";
import { INVOLVEMENT_ROUTES } from "@/content/site";

/** The section "Find your place": photo cards in a row that the previous and next buttons step through one at a time. */
export function InvolvementCarousel() {
  const track = useRef<HTMLUListElement>(null);
  // A smooth scroll takes time, so a second press must start from where the first is heading, not where it is now.
  const heading = useRef<{ left: number; timer: ReturnType<typeof setTimeout> } | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (heading.current) clearTimeout(heading.current.timer);
    };
  }, [measure]);

  const step = (direction: 1 | -1) => {
    const el = track.current;
    const [first, second] = el?.children ?? [];
    if (!el || !(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return;
    const stride = second.offsetLeft - first.offsetLeft;
    const from = heading.current?.left ?? el.scrollLeft;
    const left = Math.min(
      Math.max(Math.round(from / stride) + direction, 0) * stride,
      el.scrollWidth - el.clientWidth,
    );
    if (heading.current) clearTimeout(heading.current.timer);
    heading.current = { left, timer: setTimeout(() => (heading.current = null), 700) };
    el.scrollTo({ left });
  };

  // Tabbing to a card that is clipped by the track brings the whole card into view.
  const revealFocused = (event: FocusEvent<HTMLUListElement>) => {
    event.target.closest("li")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const controls = (
    <>
      <button
        type="button"
        aria-label="Previous audience"
        aria-disabled={edge.start}
        className={STEP_BUTTON_CLASS}
        onClick={() => !edge.start && step(-1)}
      >
        <ChevronLeft aria-hidden className="size-6" />
      </button>
      <button
        type="button"
        aria-label="Next audience"
        aria-disabled={edge.end}
        className={STEP_BUTTON_CLASS}
        onClick={() => !edge.end && step(1)}
      >
        <ChevronRight aria-hidden className="size-6" />
      </button>
    </>
  );

  return (
    <Section id="audiences" labelledBy="audiences-title" className="scroll-mt-24">
      <SectionHeading id="audiences-title" title="Find your place" reveal={false} action={controls} />
      <ul
        ref={track}
        onScroll={measure}
        onFocus={revealFocused}
        className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {INVOLVEMENT_ROUTES.map((route, index) => (
          <li
            key={route.title}
            className="min-w-0 shrink-0 basis-[84%] snap-start sm:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
          >
            <article className="group relative isolate flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-[28px] bg-night-2 p-6 pt-32 sm:min-h-[28rem] sm:pt-40 lg:min-h-[34rem] lg:p-8 lg:pt-40">
              <Image
                src={route.photo.src}
                alt={route.photo.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 84vw"
                className="-z-20 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/95 via-night/70 to-night/10" />
              <span
                aria-hidden
                className="absolute top-4 right-6 text-[5.5rem] leading-none font-extrabold tracking-[-0.06em] text-cream/20 transition-colors duration-700 group-hover:text-cream/40"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-3xl font-extrabold tracking-[-0.035em] text-cream lg:text-[2rem] xl:text-4xl">{route.title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-cream/80">{route.body}</p>
              <div className="mt-7">
                <ButtonLink href={route.cta.href} external={route.cta.external} tone="white">
                  {route.cta.label}
                </ButtonLink>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}

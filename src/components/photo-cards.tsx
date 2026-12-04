import Image from "next/image";
import { ButtonLink, revealDelay } from "@/components/ui";

export type PhotoCard = { href: string; title: string; summary: string; photo: { src: string; alt: string } };

/** Numbered photo cards for index pages. */
export function PhotoCards({ cards }: { cards: readonly PhotoCard[] }) {
  return (
    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card, index) => (
        <li key={card.href} data-reveal style={revealDelay(index % 3)}>
          <article className="group relative isolate flex h-full min-h-[34rem] flex-col justify-end overflow-hidden rounded-[28px] bg-night-2 p-6 sm:p-8 lg:min-h-[40rem]">
            <Image
              src={card.photo.src}
              alt={card.photo.alt}
              fill
              sizes="(min-width: 1280px) 416px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
              className="-z-20 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/95 via-night/60 to-night/10" />
            <span
              aria-hidden
              className="absolute top-4 right-6 text-[5.5rem] leading-none font-extrabold tracking-[-0.06em] text-cream/20 transition-colors duration-700 group-hover:text-cream/40 sm:text-[7.5rem]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="text-3xl font-extrabold tracking-[-0.035em] text-cream sm:text-4xl">{card.title}</h3>
            <p className="mt-3 max-w-sm text-sm leading-6 text-cream/80">{card.summary}</p>
            <div className="mt-7">
              <ButtonLink href={card.href} tone="white">
                Learn more<span className="sr-only"> about {card.title}</span>
              </ButtonLink>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

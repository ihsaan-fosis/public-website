import Image from "next/image";
import Link from "next/link";
import {
  ENGAGEMENT,
  FLYWHEEL,
  GAP_STATEMENT,
  IMPACT_PHOTOS,
  PATHWAY,
  STORIES,
  TRACTION,
  TRACTION_CITIES,
  VOICES_SUMMARY,
} from "@/content/impact";
import { getProgrammePage } from "@/content/programmes";
import { cn } from "@/lib/utils";
import { CountUp, ScrollWords } from "./motion";
import { ClosingCta } from "./sections";
import {
  displayClass,
  PhotoFrame,
  revealDelay,
  Section,
  SectionHeading,
  SectionTitle,
} from "./ui";

/** Why the work exists, as one scroll-lit statement. The figures behind it are on the About page. */
export function GapChapter() {
  return (
    <Section labelledBy="gap-title">
      <h2
        id="gap-title"
        className={cn("max-w-5xl text-3xl leading-[1.15] sm:text-5xl sm:leading-[1.1] lg:text-[3.5rem]", displayClass)}
      >
        <ScrollWords text={GAP_STATEMENT} />
      </h2>
    </Section>
  );
}

/** The mission, then the seven steps from a first question to a first offer beside one photograph. */
export function PathwayChapter() {
  return (
    <Section labelledBy="pathway-title">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1fr] lg:gap-16">
        <PhotoFrame src={IMPACT_PHOTOS.pathway.src} alt={IMPACT_PHOTOS.pathway.alt} sticky />
        <div>
          <div data-reveal>
            <SectionTitle id="pathway-title">
              One pathway from first question to first offer
            </SectionTitle>
          </div>
          <ol className="mt-10 border-t border-ink/10">
            {PATHWAY.map((step, index) => (
              <li
                key={step.title}
                data-reveal
                style={revealDelay(index % 3)}
                className="flex items-baseline gap-6 border-b border-ink/10 py-6"
              >
                <span aria-hidden className="w-6 shrink-0 text-xs text-ink/45">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-2xl leading-tight font-medium tracking-[-0.03em] text-ink sm:text-3xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-[15px] leading-7 text-ink/70">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}

/** Reach, equip, return as three photo cards, built like the home page's involvement panels. */
export function FlywheelChapter() {
  return (
    <Section labelledBy="flywheel-title">
      <SectionHeading id="flywheel-title" title="Reach. Equip. Return." />
      <ul className="mt-10 grid gap-4 lg:grid-cols-3">
        {FLYWHEEL.map((stage, index) => (
          <li key={stage.title} data-reveal style={revealDelay(index)}>
            <article className="group relative isolate flex h-full min-h-[28rem] flex-col justify-end overflow-hidden rounded-[28px] bg-night-2 p-6 sm:p-8 lg:min-h-[36rem]">
              <Image
                src={stage.photo.src}
                alt={stage.photo.alt}
                fill
                sizes="(min-width: 1280px) 416px, (min-width: 1024px) 31vw, 100vw"
                className="-z-20 object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/95 via-night/70 to-night/10" />
              <span
                aria-hidden
                className="absolute top-4 right-6 text-[5.5rem] leading-none font-extrabold tracking-[-0.06em] text-cream/20 transition-colors duration-700 group-hover:text-cream/40"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-3xl font-extrabold tracking-[-0.035em] text-cream sm:text-4xl">{stage.title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-cream/80">{stage.body}</p>
              <p className="mt-5 max-w-sm border-t border-cream/20 pt-4 text-sm leading-6 font-bold text-cream">
                {stage.proof}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const LARGEST_YEAR = Math.max(...ENGAGEMENT.map((year) => year.count));

/** One figure size for both columns, so the yearly counts and the headline stats read as one set. */
const TRACTION_FIGURE = "text-3xl font-medium tracking-[-0.03em] text-ink sm:text-[2.6rem]";

/** Year-on-year growth as two ruled rows with a thin bar each, beside the headline figures as an unboxed list. */
export function TractionChapter() {
  return (
    <Section labelledBy="traction-title">
      <SectionHeading id="traction-title" title="Student engagement tripled in a year" />
      <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div data-reveal className="flex flex-col">
          <ul className="flex flex-1 flex-col border-t border-ink/10">
            {ENGAGEMENT.map((year) => (
              <li key={year.label} className="flex flex-1 flex-col justify-center border-b border-ink/10 py-5">
                <div className="flex items-baseline justify-between gap-6">
                  <p className="text-sm leading-6 text-ink/65">{year.label}</p>
                  <p className={TRACTION_FIGURE}>
                    <CountUp value={year.display} />
                  </p>
                </div>
                <div aria-hidden className="mt-4 h-1.5 w-full rounded-full bg-ink/15">
                  <div
                    className="h-full rounded-full bg-ihsaan-blue dark:bg-ihsaan-light-blue"
                    style={{ width: `${(year.count / LARGEST_YEAR) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] leading-6 text-ink/65">Students engaged at events, by academic year.</p>
        </div>
        <div data-reveal style={revealDelay(1)} className="flex flex-col">
          <dl className="border-t border-ink/10">
            {TRACTION.map((stat) => (
              <div key={stat.label} className="flex items-baseline justify-between gap-6 border-b border-ink/10 py-5">
                <dt className="max-w-[16rem] text-sm leading-6 text-ink/65">{stat.label}</dt>
                <dd className={TRACTION_FIGURE}>
                  <CountUp value={stat.value} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] leading-6 text-ink/65">Conferences: {TRACTION_CITIES}.</p>
        </div>
      </div>
    </Section>
  );
}

/** Four outcomes as an editorial list beside one photograph. Each links to the programme page that shows the student's words. */
export function StoriesChapter() {
  return (
    <Section labelledBy="stories-title">
      <SectionHeading id="stories-title" title="From programmes to offers" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
        <div>
          <ol className="border-t border-ink/10">
            {STORIES.map((story, index) => {
              const page = getProgrammePage(story.href.replace("/programmes/", ""));
              return (
                <li key={story.outcome} data-reveal style={revealDelay(index % 3)} className="border-b border-ink/10 py-8">
                  <p className="text-sm text-ink/65">{story.programme}</p>
                  <h3 className="mt-3 text-2xl leading-tight font-medium tracking-[-0.03em] text-ink sm:text-3xl">
                    {story.outcome}
                  </h3>
                  <p className="mt-3 text-sm text-ink/65">{story.attribution}</p>
                  {page ? (
                    <p className="mt-4 text-sm">
                      <Link href={story.href} className="font-medium text-ink underline underline-offset-4 hover:no-underline">
                        More about {page.title}
                      </Link>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <p className="mt-8 max-w-xl text-[13px] leading-6 text-ink/65">{VOICES_SUMMARY}</p>
        </div>
        <PhotoFrame src={IMPACT_PHOTOS.stories.src} alt={IMPACT_PHOTOS.stories.alt} sticky />
      </div>
    </Section>
  );
}

/** The close, built like the home closing call to action. */
export function ImpactClosing() {
  return <ClosingCta title="Let's close the gap together." />;
}

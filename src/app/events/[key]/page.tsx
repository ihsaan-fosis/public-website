import { ArrowLeft, MapPin, Ticket, Video } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, type ReactNode } from "react";
import { Poster } from "@/components/events-section";
import { ClosingCta } from "@/components/sections";
import { ButtonLink, Container, displayClass } from "@/components/ui";
import { memberPortalEventSignInUrl } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { getPortalEvent, type EventDetailView } from "@/lib/portal-events";

type Params = { key: string };

// Events are edited in the member portal, so each request reads the current one.
export const dynamic = "force-dynamic";

const loadEvent = cache(getPortalEvent);

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const event = (await loadEvent((await params).key))?.event;
  if (!event) return { title: "Event", robots: { index: false } };
  return pageMetadata({
    title: event.title,
    description: `${event.title}. ${event.longDate}, ${event.location}.`,
    path: `/events/${encodeURIComponent(event.key)}`,
    image: event.posterUrl ? { src: event.posterUrl, alt: `${event.title} poster` } : undefined,
  });
}

function Fact({ icon, title, detail }: { icon: ReactNode; title: ReactNode; detail?: string }) {
  return (
    <li className="flex items-center gap-4">
      <span aria-hidden className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl text-ink ring-1 ring-ink/15">
        {icon}
      </span>
      <p className="min-w-0 text-base leading-6 font-bold break-words text-ink">
        {title}
        {detail ? <span className="block text-sm font-normal text-ink/65">{detail}</span> : null}
      </p>
    </li>
  );
}

function Registration({ event }: { event: EventDetailView }) {
  const closed = event.upcoming ? "This event has already started." : "This event has ended. See you next time.";
  const places = event.requiresApproval
    ? "Places are limited. We will email you once your place is confirmed."
    : "Places are limited. Register to get your place straight away.";

  return (
    <section aria-labelledby="registration-title" className="border-y border-ink/10 py-8">
      <h2 id="registration-title" className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
        {event.registrationOpen ? "Register" : "Registration closed"}
      </h2>
      <p className="mt-2 text-[15px] leading-7 text-ink/70">{event.registrationOpen ? places : closed}</p>
      {event.registrationOpen ? (
        <>
          <div className="mt-6">
            <ButtonLink href={memberPortalEventSignInUrl(event.key)} external tone="accent" className="sm:w-full">
              Sign up
            </ButtonLink>
          </div>
          <p className="mt-3 text-sm leading-6 text-ink/65">Sign in to the member portal to register for this event.</p>
        </>
      ) : null}
    </section>
  );
}

function EventDetails({ event }: { event: EventDetailView }) {
  const virtual = /online|virtual/i.test(event.location);
  const LocationIcon = virtual ? Video : MapPin;

  return (
    <article className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16">
      <Poster event={event} eager alt={`${event.title} poster`} className="w-full max-w-md rounded-[22px] lg:col-start-1 lg:row-start-1" />

      <div className="min-w-0 max-w-2xl lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <h1 className={`text-[2.25rem] leading-[1.05] text-balance break-words sm:text-[3.5rem] ${displayClass}`}>{event.title}</h1>
        <ul className="mt-8 space-y-4">
          <Fact
            icon={
              <>
                <span className="text-[10px] leading-3 font-bold uppercase">{event.month}</span>
                <span className="text-lg leading-5 font-extrabold">{event.day}</span>
              </>
            }
            title={<time dateTime={event.startsAt}>{event.longDate}</time>}
            detail={event.timeRange}
          />
          <Fact icon={<LocationIcon className="size-5" />} title={virtual ? "Virtual" : event.location} />
          <Fact icon={<Ticket className="size-5" />} title={event.price ? `£${event.price.toFixed(2)}` : "Free"} />
        </ul>
        <div className="mt-10">
          <Registration event={event} />
        </div>
        {event.description ? (
          <section aria-labelledby="about-event-title" className="mt-10">
            <h2 id="about-event-title" className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
              About this event
            </h2>
            <p className="mt-4 text-[15px] leading-7 break-words whitespace-pre-line text-ink/75">{event.description}</p>
          </section>
        ) : null}
      </div>

      <div className="w-full max-w-md border-t border-ink/10 pt-6 lg:col-start-1 lg:row-start-2">
        <p className="flex items-center gap-3 text-[15px] font-bold text-ink">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-white ring-1 ring-ink/15">
            <Image src="/blue-icon.svg" alt="" width={24} height={24} />
          </span>
          Presented by IHSAAN
        </p>
        <Link href="/contact?topic=programmes" className="mt-3 inline-flex min-h-11 items-center text-sm text-ink/70 underline underline-offset-4 hover:text-ink">
          Contact the host
        </Link>
      </div>
    </article>
  );
}

export default async function EventPage({ params }: { params: Promise<Params> }) {
  const { key } = await params;
  const result = await loadEvent(key);
  if (result && !result.event) notFound();

  return (
    <>
      <Container id="hero" className="pt-6 pb-section sm:pt-10">
        <Link href="/#events" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink/70 hover:text-ink">
          <ArrowLeft aria-hidden className="size-4" />
          Events
        </Link>
        {result?.event ? (
          <EventDetails event={result.event} />
        ) : (
          <div className="mt-10">
            <h1 className={`mb-4 text-4xl ${displayClass}`}>Event</h1>
            <p className="mb-6 text-[15px] leading-7 text-ink/70">This event could not be loaded right now.</p>
            <ButtonLink href={memberPortalEventSignInUrl(key)} external tone="ghost">
              Open in the member portal
            </ButtonLink>
          </div>
        )}
      </Container>
      <ClosingCta title="Find your next opportunity." />
    </>
  );
}

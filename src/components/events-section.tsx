"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink, Container, SectionFooterAction, SectionHeading } from "@/components/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MEMBER_PORTAL, MEMBER_PORTAL_EVENTS_URL } from "@/content/site";
import type { EventView } from "@/lib/portal-events";
import { cn } from "@/lib/utils";

const UPCOMING_LIMIT = 4;
const PAST_LIMIT = 4;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const VIEWS = [
  { id: "list", label: "List" },
  { id: "calendar", label: "Calendar" },
] as const;

const eventHref = (event: EventView) => `/events/${encodeURIComponent(event.key)}`;

// Calendar days are plain dates, so all grid arithmetic and labels stay in UTC.
const dayDate = (key: string) => new Date(`${key}T00:00:00Z`);
const dateKey = (date: Date) => date.toISOString().slice(0, 10);
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const longDay = (key: string) => dayFormat.format(dayDate(key)).replace(",", "");
const shiftMonth = (month: string, delta: number) => {
  const date = dayDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + delta);
  return dateKey(date).slice(0, 7);
};

/** The Monday-first weeks that cover the month, and no spare row. */
function monthDays(month: string) {
  const first = dayDate(`${month}-01`);
  const offset = (first.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, index) => {
    const date = new Date(first);
    date.setUTCDate(1 - offset + index);
    return dateKey(date);
  });
}

/** The whole poster, never cropped, because posters carry their own text. Without one, the date stands in. */
export function Poster({ event, className, alt = "", eager = false }: { event: EventView; className?: string; alt?: string; eager?: boolean }) {
  return (
    <div className={cn("relative aspect-square overflow-hidden", event.posterUrl ? "bg-ink/5" : "bg-night text-cream", className)}>
      {event.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- the deployment host is not an optimiser source.
        <img
          src={event.posterUrl}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-contain transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none"
        />
      ) : (
        <span aria-hidden className="flex size-full flex-col items-center justify-center">
          <span className="text-[5rem] leading-none font-extrabold tracking-[-0.04em]">{event.day}</span>
          <span className="text-xl font-medium">{event.month}</span>
        </span>
      )}
    </div>
  );
}

function When({ event, withYear = false }: { event: EventView; withYear?: boolean }) {
  return (
    <time dateTime={event.startsAt}>
      {event.weekday} {event.day} {event.month}
      {withYear ? ` ${event.year}` : ""}, {event.time}
    </time>
  );
}

/** A single upcoming event, set wide on the page: the same poster and type as the grid, with room for its action. */
function SpotlightEvent({ event }: { event: EventView }) {
  return (
    <article className="group grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-10 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-14">
      <Link href={eventHref(event)} tabIndex={-1} aria-hidden className="block">
        <Poster event={event} className="rounded-[22px]" />
      </Link>
      <div className="min-w-0">
        <h4 className="text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.035em] text-balance text-ink sm:text-4xl">
          {event.title}
        </h4>
        <p className="mt-5 text-base leading-7 text-ink/65">
          <span className="block font-medium text-ink">
            <When event={event} />
          </span>
          {event.location}
        </p>
        <div className="mt-8">
          <ButtonLink href={eventHref(event)} tone="accent">
            View event<span className="sr-only">: {event.title}</span>
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

const GROUP_TITLE = "mb-8 text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.035em] text-ink sm:text-4xl";

/** Large posters, each one a link to its event. `past` cards carry the year. */
function PosterGrid({
  events,
  label,
  past = false,
  heading: Heading = "h3",
  className,
}: {
  events: readonly EventView[];
  label: string;
  past?: boolean;
  heading?: "h3" | "h4";
  className?: string;
}) {
  return (
    <ul aria-label={label} className={cn("grid gap-x-4 gap-y-10 sm:grid-cols-2", past ? "grid-cols-2 lg:grid-cols-4" : "lg:grid-cols-3", className)}>
      {events.map((event) => (
        <li key={event.key} className="min-w-0">
          <Link
            href={eventHref(event)}
            className="group block rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <Poster event={event} className="rounded-[22px]" />
            <Heading
              className={cn(
                "mt-4 leading-tight font-extrabold tracking-[-0.03em] text-ink group-hover:underline group-hover:underline-offset-4",
                past ? "line-clamp-2 text-base sm:text-xl" : "text-2xl sm:text-3xl",
              )}
            >
              {event.title}
            </Heading>
            <p className="mt-2 text-sm leading-6 text-ink/65">
              <When event={event} withYear={past} />
              <span className="block truncate">{event.location}</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function EventListView({ events }: { events: readonly EventView[] }) {
  const upcoming = events.filter((event) => event.upcoming).slice(0, UPCOMING_LIMIT);
  const past = events.filter((event) => !event.upcoming).slice(-PAST_LIMIT).reverse();
  return (
    <Container className="mt-10">
      {/* Upcoming events follow the section title directly, so this heading is for structure only. */}
      <h3 className="sr-only">Upcoming</h3>
      {upcoming.length === 0 ? (
        <p className="border-y border-ink/10 py-10 text-2xl font-medium tracking-[-0.03em] text-ink">No upcoming events are scheduled yet.</p>
      ) : upcoming.length === 1 ? (
        <ul aria-label="Upcoming events">
          <li>
            <SpotlightEvent event={upcoming[0]} />
          </li>
        </ul>
      ) : (
        <PosterGrid events={upcoming} heading="h4" label="Upcoming events" />
      )}
      {past.length ? (
        <div className="mt-10 sm:mt-16">
          <h3 className={GROUP_TITLE}>Past events</h3>
          <PosterGrid events={past} past heading="h4" label="Past events" />
        </div>
      ) : null}
    </Container>
  );
}

const MONTH_BUTTON =
  "inline-flex size-12 items-center justify-center rounded-full text-ink ring-1 ring-ink/25 hover:bg-ink hover:text-page focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent";

function EventCalendar({ events, today }: { events: readonly EventView[]; today: string }) {
  // Open on the next event's day, or today when nothing is scheduled.
  const [selected, setSelected] = useState(() => events.find((event) => event.upcoming)?.dayKey ?? today);
  const [month, setMonth] = useState(() => selected.slice(0, 7));
  const onDay = (key: string) => events.filter((event) => event.dayKey === key);
  const dayEvents = onDay(selected);

  return (
    <Container className="mt-8 sm:mt-10">
      <section aria-label="Event calendar">
        <div className="flex items-center justify-between gap-4 pb-6">
          <h3 aria-live="polite" className="text-[1.75rem] leading-[1.1] font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
            {monthFormat.format(dayDate(`${month}-01`))}
          </h3>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous month" className={MONTH_BUTTON} onClick={() => setMonth(shiftMonth(month, -1))}>
              <ChevronLeft aria-hidden className="size-6" />
            </button>
            <button type="button" aria-label="Next month" className={MONTH_BUTTON} onClick={() => setMonth(shiftMonth(month, 1))}>
              <ChevronRight aria-hidden className="size-6" />
            </button>
          </div>
        </div>
        <div aria-hidden className="grid grid-cols-7 gap-1 pb-2 text-[11px] font-bold tracking-[0.1em] text-ink/65 uppercase sm:gap-2">
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="max-sm:text-center">
              {weekday}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {monthDays(month).map((key) => {
            const sessions = onDay(key);
            const poster = sessions.find((event) => event.posterUrl)?.posterUrl;
            const count = sessions.length ? `, ${sessions.length} event${sessions.length === 1 ? "" : "s"}` : "";
            return (
              <button
                key={key}
                type="button"
                aria-label={`${longDay(key)}${count}`}
                aria-pressed={key === selected}
                onClick={() => {
                  setSelected(key);
                  setMonth(key.slice(0, 7));
                }}
                className={cn(
                  "relative aspect-square min-w-0 overflow-hidden rounded-lg ring-offset-2 ring-offset-page focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink aria-pressed:ring-3 aria-pressed:ring-ink sm:rounded-2xl",
                  sessions.length ? "bg-night-2 text-cream" : "bg-ink/5 text-ink hover:bg-ink/10",
                  !key.startsWith(month) && "opacity-45",
                )}
              >
                {poster ? (
                  // eslint-disable-next-line @next/next/no-img-element -- the deployment host is not an optimiser source.
                  <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
                ) : null}
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 inline-flex size-6 items-center justify-center rounded-full text-xs font-extrabold sm:top-2 sm:left-2 sm:size-10 sm:text-lg",
                    key === today ? "bg-ihsaan-lavender text-night" : sessions.length ? "bg-night/85 text-cream" : "",
                  )}
                >
                  {Number(key.slice(8))}
                </span>
                {sessions.length && !poster ? (
                  <span aria-hidden className="absolute inset-x-2 bottom-2 truncate text-left text-xs font-medium max-sm:hidden">
                    {sessions[0].title}
                  </span>
                ) : null}
                {sessions.length > 1 ? (
                  <span aria-hidden className="absolute right-1 bottom-1 rounded-full bg-night/85 px-2 text-[11px] font-bold text-cream sm:right-2 sm:bottom-2">
                    +{sessions.length - 1}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-live="polite" aria-label="Events on the selected day" className="mt-10 sm:mt-16">
        <h3 className="mb-6 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">{longDay(selected)}</h3>
        {dayEvents.length ? (
          <PosterGrid events={dayEvents} heading="h4" label="Events on this day" />
        ) : (
          <p className="border-y border-ink/10 py-6 text-[15px] leading-7 text-ink/70">No events on this day.</p>
        )}
      </section>
    </Container>
  );
}

/** The home page's "Events" block: upcoming and recent event posters, or a month calendar. `events` is null when they could not be read. */
export function EventsSection({ events, today }: { events: readonly EventView[] | null; today: string }) {
  const allEvents = (
    <ButtonLink href={MEMBER_PORTAL_EVENTS_URL} external tone="accent">
      All events
    </ButtonLink>
  );
  return (
    <section id="events" aria-labelledby="events-title" className="relative scroll-mt-24">
      <Tabs defaultValue="list">
        <Container>
          <SectionHeading
            id="events-title"
            title="Events"
            reveal={false}
            action={
              events ? (
                <>
                  <TabsList aria-label="View" className="max-md:order-last max-md:w-full md:mr-3">
                    {VIEWS.map((option) => (
                      <TabsTrigger key={option.id} value={option.id}>
                        {option.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {allEvents}
                </>
              ) : null
            }
          />
        </Container>
        {events === null ? (
          <Container className="mt-10">
            <div className="border-t border-ink/10 pt-8">
              <p className="mb-5 text-[15px] leading-7 text-ink/70">Events could not be loaded right now.</p>
              <ButtonLink href={MEMBER_PORTAL.href} external tone="accent">
                Open the member portal
              </ButtonLink>
            </div>
          </Container>
        ) : (
          <>
            <TabsContent value="list">
              <EventListView events={events} />
            </TabsContent>
            <TabsContent value="calendar">
              <EventCalendar events={events} today={today} />
            </TabsContent>
            <Container className="md:hidden">
              <SectionFooterAction>{allEvents}</SectionFooterAction>
            </Container>
          </>
        )}
      </Tabs>
    </section>
  );
}

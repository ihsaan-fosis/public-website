import "server-only";

import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { z } from "zod";

const FETCH_TIMEOUT_MS = 3000;

// The member platform owns these functions. They are public, read-only, and return public events only.
const listPublic = makeFunctionReference<"query", Record<string, never>, unknown>("events:listPublic");
const getPublic = makeFunctionReference<"query", { key: string }, unknown>("events:getPublic");

/** Epoch milliseconds that `Date` can format without throwing. */
const timestamp = z.number().min(-8.64e15).max(8.64e15);

const eventSchema = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  location: z.string(),
  startsAt: timestamp,
  endsAt: timestamp.optional(),
  timezone: z.string().optional(),
  // A bad poster address costs that event its picture, not the whole list.
  posterUrl: z.url({ protocol: /^https$/ }).optional().catch(undefined),
});

const eventsSchema = z.array(eventSchema);

const eventDetailSchema = eventSchema
  .extend({
    description: z.string().optional(),
    price: z.number().positive().optional(),
    requiresApproval: z.boolean(),
  })
  .nullable();

export type PortalEvent = z.infer<typeof eventsSchema>[number];

/** An event with every date already formatted on the server, so the browser never re-formats it differently. */
export type EventView = {
  key: string;
  title: string;
  location: string;
  posterUrl?: string;
  startsAt: string;
  /** Calendar day in the event's own timezone, as `YYYY-MM-DD`. */
  dayKey: string;
  weekday: string;
  day: string;
  month: string;
  year: string;
  time: string;
  upcoming: boolean;
};

const FALLBACK_TIME_ZONE = "Europe/London";

function knownTimeZone(timeZone: string | undefined) {
  if (!timeZone) return FALLBACK_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone });
    return timeZone;
  } catch {
    return FALLBACK_TIME_ZONE;
  }
}

function dateParts(at: number, timeZone: string) {
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).format(at);
  return {
    // en-CA writes dates as YYYY-MM-DD.
    dayKey: new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at),
    weekday: format({ weekday: "short" }),
    day: format({ day: "numeric" }),
    month: format({ month: "short" }),
    year: format({ year: "numeric" }),
    time: format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
  };
}

export function todayKey(now: number) {
  return dateParts(now, FALLBACK_TIME_ZONE).dayKey;
}

export function toEventViews(events: readonly PortalEvent[], now: number): EventView[] {
  return events.map((event) => ({
    key: event.key,
    title: event.title,
    location: event.location,
    posterUrl: event.posterUrl,
    startsAt: new Date(event.startsAt).toISOString(),
    ...dateParts(event.startsAt, knownTimeZone(event.timezone)),
    upcoming: (event.endsAt ?? event.startsAt) >= now,
  }));
}

/** Runs one public portal query. Null means the portal could not be read. */
async function readPortal<T>(schema: z.ZodType<T>, query: (client: ConvexHttpClient) => Promise<unknown>): Promise<{ data: T } | null> {
  const url = process.env.CONVEX_URL;
  if (!url) return null;

  try {
    const client = new ConvexHttpClient(url, {
      fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }),
    });
    const parsed = schema.safeParse(await query(client));
    if (parsed.success) return { data: parsed.data };
    console.error("Portal events response had an unexpected shape.");
  } catch (error) {
    console.error("Could not load events from Convex.", error);
  }
  return null;
}

/**
 * Public events from the member portal, soonest first.
 * Null means they could not be read, which is different from an empty list: that means none exist.
 */
export async function getPortalEvents(): Promise<readonly PortalEvent[] | null> {
  const result = await readPortal(eventsSchema, (client) => client.query(listPublic, {}));
  return result ? result.data : null;
}

export type EventDetailView = EventView & {
  /** For example `Wednesday 9 December 2026`. */
  longDate: string;
  /** Start, end when it falls on the same day, and the zone name. */
  timeRange: string;
  description?: string;
  price?: number;
  requiresApproval: boolean;
  /** The portal takes registrations until the event starts. */
  registrationOpen: boolean;
};

function toEventDetailView(event: NonNullable<z.infer<typeof eventDetailSchema>>, now: number): EventDetailView {
  const timeZone = knownTimeZone(event.timezone);
  const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone });
  const time = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone });
  const endsAt = event.endsAt !== undefined && event.endsAt > event.startsAt ? event.endsAt : undefined;
  const sameDay = endsAt !== undefined && date.format(endsAt) === date.format(event.startsAt);
  const zone = new Intl.DateTimeFormat("en-GB", { timeZoneName: "short", timeZone })
    .formatToParts(event.startsAt)
    .find((part) => part.type === "timeZoneName")?.value;
  const until = endsAt === undefined ? "" : ` to ${sameDay ? "" : `${date.format(endsAt)}, `}${time.format(endsAt)}`;

  return {
    ...toEventViews([event], now)[0],
    longDate: date.format(event.startsAt),
    timeRange: `${time.format(event.startsAt)}${until}${zone ? ` ${zone}` : ""}`,
    description: event.description,
    price: event.price,
    requiresApproval: event.requiresApproval,
    registrationOpen: event.startsAt >= now,
  };
}

/** One public event. `event` is null when no public event has this key; the whole result is null when the portal could not be read. */
export async function getPortalEvent(key: string): Promise<{ event: EventDetailView | null } | null> {
  const result = await readPortal(eventDetailSchema, (client) => client.query(getPublic, { key }));
  if (!result) return null;
  return { event: result.data ? toEventDetailView(result.data, Date.now()) : null };
}

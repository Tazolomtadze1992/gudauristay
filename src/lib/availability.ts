import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { nightsOf, parseIcs, type Stay } from "./ical";
import { serviceClient } from "./supabase/service";

export type FeedSource = "airbnb" | "booking";
export const feedSources: FeedSource[] = ["airbnb", "booking"];

export type Availability = {
  /** Nights (by date, "2026-12-10") that can't be booked: blocked by the owner or booked elsewhere. */
  unavailable: string[];
  /** Nights with a special price, in USD. Other nights use the apartment's normal price. */
  prices: Record<string, number>;
};

export type Feed = {
  source: FeedSource;
  url: string;
  stays: Stay[];
  syncedAt: string | null;
  error: string | null;
};

export type OwnerCalendar = {
  /** Nights the owner blocked by hand. */
  blocked: string[];
  prices: Record<string, number>;
  feeds: Feed[];
};

const EMPTY: Availability = { unavailable: [], prices: {} };

/** Airbnb / Booking.com calendars are re-read at most this often. */
const FEED_MAX_AGE_MS = 10 * 60 * 1000;

export const availabilityTag = (listingId: string) => `availability:${listingId}`;

/** Today's date in Gudauri, as "2026-12-02". */
export function todayInGeorgia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tbilisi" }).format(new Date());
}

type FeedRow = {
  source: FeedSource;
  url: string;
  events: Stay[];
  synced_at: string | null;
  error: string | null;
};

/** Only stays that haven't ended yet (check-out after today); past ones don't matter. */
const upcoming = (stays: Stay[]) => {
  const today = todayInGeorgia();
  return stays.filter((s) => s.end > today);
};

const toFeed = (row: FeedRow): Feed => ({
  source: row.source,
  url: row.url,
  stays: upcoming(row.events ?? []),
  syncedAt: row.synced_at,
  error: row.error,
});

/**
 * Reads the linked Airbnb / Booking.com calendars, re-downloading any older than 10 minutes
 * (or all of them with `force`). A failed download keeps the last good copy, so nights booked
 * elsewhere never turn bookable just because Airbnb was briefly unreachable.
 */
export async function loadFeeds(listingId: string, { force = false } = {}): Promise<Feed[]> {
  const db = serviceClient();
  if (!db) return [];
  const { data, error } = await db
    .from("calendar_feeds")
    .select("source,url,events,synced_at,error")
    .eq("listing_id", listingId);
  if (error) throw new Error(`calendar_feeds: ${error.message}`);

  return Promise.all(
    (data as FeedRow[]).map(async (row) => {
      const age = row.synced_at ? Date.now() - Date.parse(row.synced_at) : Infinity;
      if (!force && age < FEED_MAX_AGE_MS) return toFeed(row);

      const now = new Date().toISOString();
      try {
        const res = await fetch(row.url, {
          cache: "no-store",
          signal: AbortSignal.timeout(10_000),
          headers: { "User-Agent": "GudauriStay-CalendarSync/1.0" },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (!text.includes("BEGIN:VCALENDAR")) throw new Error("not a calendar");
        const events = upcoming(parseIcs(text));
        await db
          .from("calendar_feeds")
          .update({ events, synced_at: now, error: null })
          .eq("listing_id", listingId)
          .eq("source", row.source);
        return toFeed({ ...row, events, synced_at: now, error: null });
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        // Record the failure but keep the old bookings; retry on the next read.
        await db
          .from("calendar_feeds")
          .update({ error: message, synced_at: now })
          .eq("listing_id", listingId)
          .eq("source", row.source);
        return toFeed({ ...row, error: message, synced_at: now });
      }
    }),
  );
}

/** The owner's own blocks and prices from today on. */
async function loadDays(listingId: string) {
  const db = serviceClient();
  if (!db) return { blocked: [], prices: {} };
  const { data, error } = await db
    .from("calendar_days")
    .select("day,blocked,price_usd")
    .eq("listing_id", listingId)
    .gte("day", todayInGeorgia())
    .order("day");
  if (error) throw new Error(`calendar_days: ${error.message}`);

  const blocked: string[] = [];
  const prices: Record<string, number> = {};
  for (const row of data as { day: string; blocked: boolean; price_usd: number | null }[]) {
    if (row.blocked) blocked.push(row.day);
    if (row.price_usd) prices[row.day] = row.price_usd;
  }
  return { blocked, prices };
}

/** Everything the owner's calendar screen shows. Always fresh (not cached). */
export async function getOwnerCalendar(listingId: string, opts?: { force?: boolean }): Promise<OwnerCalendar> {
  const [days, feeds] = await Promise.all([loadDays(listingId), loadFeeds(listingId, opts)]);
  return { ...days, feeds };
}

/**
 * Nights a guest can't book, and special prices, for the public site. Cached and shared by all
 * visitors; refreshed every few minutes (so new Airbnb bookings show up) and immediately when the
 * owner changes something.
 */
export async function getAvailability(listingId: string): Promise<Availability> {
  "use cache: remote";
  cacheTag(availabilityTag(listingId));
  cacheLife({ stale: 30, revalidate: 300, expire: 3600 });

  if (!serviceClient()) return EMPTY;
  try {
    const { blocked, prices, feeds } = await getOwnerCalendar(listingId);
    const today = todayInGeorgia();
    const booked = nightsOf(feeds.flatMap((f) => f.stays)).filter((d) => d >= today);
    return { unavailable: [...new Set([...blocked, ...booked])].sort(), prices };
  } catch (e) {
    // Never take the stay page down over the calendar; guests still confirm by chat.
    console.error("Availability unavailable:", e);
    return EMPTY;
  }
}

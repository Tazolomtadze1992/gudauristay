import { connection } from "next/server";
import { feedSources, getOwnerCalendar, todayInGeorgia, type FeedSource } from "@/lib/availability";
import { buildIcs, nightsOf, staysOf } from "@/lib/ical";
import { getAdminListing } from "@/lib/listing-store";

/**
 * The calendar Airbnb / Booking.com import, e.g. /api/calendar/slope-view-studio/airbnb.ics.
 * It lists every night that's taken: blocked by the owner or booked on the *other* sites.
 * (Airbnb's own bookings are left out of Airbnb's copy, so they never echo back as a block.)
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/calendar/[id]/[feed]">) {
  await connection();
  const { id, feed } = await params;
  const target = feed.replace(/\.ics$/, "") as FeedSource | "all";
  const listing = await getAdminListing(id);
  if (!listing || (target !== "all" && !feedSources.includes(target))) {
    return new Response("Not found", { status: 404 });
  }

  const calendar = await getOwnerCalendar(id);
  const today = todayInGeorgia();
  const elsewhere = calendar.feeds.filter((f) => f.source !== target).flatMap((f) => f.stays);
  const nights = [...calendar.blocked, ...nightsOf(elsewhere)].filter((d) => d >= today);

  const body = buildIcs(`Gudauri Stays · ${listing.title.en}`, `${id}-${target}`, staysOf(nights));
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="${id}-${target}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}

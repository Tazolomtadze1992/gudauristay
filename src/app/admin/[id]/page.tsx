import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/admin/auth";
import { feedSources, getOwnerCalendar, todayInGeorgia } from "@/lib/availability";
import { getAdminListing } from "@/lib/listing-store";
import { siteUrl } from "@/lib/site";
import { AdminHeader } from "../admin-header";
import { CalendarEditor } from "./calendar-editor";
import { ListingTabs } from "./listing-tabs";
import { SyncPanel } from "./sync-panel";

export default function ListingAdminPage({ params }: PageProps<"/admin/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-24 h-8 w-48 animate-pulse rounded-lg bg-line" />}>
      <ListingAdmin params={params} />
    </Suspense>
  );
}

async function ListingAdmin({ params }: { params: PageProps<"/admin/[id]">["params"] }) {
  await requireOwner();
  const { id } = await params;
  const listing = await getAdminListing(id);
  if (!listing) notFound();
  const calendar = await getOwnerCalendar(id);

  return (
    <>
      <AdminHeader back />
      <main className="mx-auto max-w-5xl px-4 pb-40 pt-6 sm:pt-8">
        <ListingTabs listing={listing} active="calendar" />
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <CalendarEditor
            listingId={id}
            basePrice={listing.priceUsd}
            today={todayInGeorgia()}
            blocked={calendar.blocked}
            prices={calendar.prices}
            elsewhere={calendar.feeds.map((f) => ({ source: f.source, stays: f.stays }))}
          />
          <SyncPanel
            listingId={id}
            feeds={feedSources.map((source) => {
              const feed = calendar.feeds.find((f) => f.source === source);
              return {
                source,
                url: feed?.url ?? "",
                syncedAt: feed?.syncedAt ?? null,
                error: feed?.error ?? null,
                stays: feed?.stays.length ?? 0,
                exportUrl: `${siteUrl}/api/calendar/${id}/${source}.ics`,
              };
            })}
          />
        </div>
      </main>
    </>
  );
}

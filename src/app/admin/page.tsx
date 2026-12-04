import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  EyeOff,
  ImageOff,
  Link2Off,
  Plus,
  Settings,
} from "lucide-react";
import { requireOwner } from "@/lib/admin/auth";
import { getOwnerCalendar, todayInGeorgia } from "@/lib/availability";
import { nightsOf } from "@/lib/ical";
import { getAdminListings, type AdminListing } from "@/lib/listing-store";
import { AdminHeader } from "./admin-header";
import { ListingOrder } from "./listing-order";
import { fill, t } from "./strings";

export default function AdminHome() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  await requireOwner();
  const listings = await getAdminListings();
  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">{t.home.title}</h1>
          <Link
            href="/admin/new"
            className="flex h-11 items-center gap-1.5 rounded-full bg-accent pl-4 pr-5 font-semibold text-white press hover:bg-accent-strong"
          >
            <Plus className="size-5" />
            {t.home.add}
          </Link>
        </div>
        <p className="mt-2 text-sm text-muted">{t.home.orderHint}</p>
        {/* One column, so "up" and "down" always mean earlier and later on the site. */}
        <ListingOrder
          items={listings.map((listing) => ({
            id: listing.id,
            card: (
              <Suspense fallback={<Card listing={listing} />}>
                <CardWithStatus listing={listing} />
              </Suspense>
            ),
          }))}
        />
        <Link
          href="/admin/site"
          className="group mt-6 flex max-w-3xl items-center gap-4 rounded-3xl border border-transparent bg-surface p-4 shadow-raise transition-shadow hover:shadow-float"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-subtle text-muted">
            <Settings className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t.site.title}</span>
            <span className="mt-0.5 block text-sm text-muted">
              {t.site.homeHint}
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
        </Link>
      </main>
    </>
  );
}

async function CardWithStatus({ listing }: { listing: AdminListing }) {
  const calendar = await getOwnerCalendar(listing.id);
  const today = todayInGeorgia();
  const taken = new Set([
    ...calendar.blocked,
    ...nightsOf(calendar.feeds.flatMap((f) => f.stays)),
  ]);
  const upcoming = [...taken].filter((d) => d >= today).length;
  const status = !calendar.feeds.length
    ? "none"
    : calendar.feeds.some((f) => f.error)
      ? "error"
      : "ok";
  return <Card listing={listing} upcoming={upcoming} status={status} />;
}

function Card({
  listing,
  upcoming,
  status,
}: {
  listing: AdminListing;
  upcoming?: number;
  status?: "none" | "error" | "ok";
}) {
  return (
    <Link
      href={`/admin/${listing.id}`}
      className="group flex items-center gap-3 rounded-3xl border border-transparent bg-surface p-3 shadow-raise transition-shadow hover:shadow-float sm:gap-4"
    >
      {listing.images[0] ? (
        <Image
          src={listing.images[0]}
          alt=""
          width={96}
          height={96}
          className={`size-16 shrink-0 rounded-2xl object-cover sm:size-24 ${listing.hidden ? "opacity-50 grayscale" : ""}`}
        />
      ) : (
        <span
          className="grid size-16 shrink-0 place-items-center rounded-2xl bg-subtle text-muted sm:size-24"
          title={t.home.noPhoto}
        >
          <ImageOff className="size-6" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{listing.title.ka}</p>
        <p className="mt-0.5 text-sm text-muted">
          {listing.priceUsd ? `$${listing.priceUsd} / ${t.home.perNight}` : "—"}
        </p>
        {listing.hidden && (
          <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-xs font-medium text-muted">
            <EyeOff className="size-3.5" />
            {t.home.hidden}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {upcoming !== undefined && (
            <span className="flex items-center gap-1">
              <CalendarDays className="size-3.5" />
              {fill(t.home.nextStays, { n: upcoming })}
            </span>
          )}
          {status === "ok" && (
            <span className="flex items-center gap-1 text-accent-ink">
              <CircleCheck className="size-3.5" />
              {t.home.synced}
            </span>
          )}
          {status === "error" && (
            <span className="flex items-center gap-1 text-danger-ink">
              <CircleAlert className="size-3.5" />
              {t.home.syncProblem}
            </span>
          )}
          {status === "none" && (
            <span className="flex items-center gap-1">
              <Link2Off className="size-3.5" />
              {t.home.notSynced}
            </span>
          )}
        </div>
      </div>
      <ChevronRight className="hidden size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 sm:block" />
    </Link>
  );
}

function HomeSkeleton() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-20">
      <div className="h-8 w-40 animate-pulse rounded-lg bg-line" />
    </main>
  );
}

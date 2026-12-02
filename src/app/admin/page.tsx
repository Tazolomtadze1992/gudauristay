import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronRight, CircleAlert, CircleCheck, Link2Off } from "lucide-react";
import { requireOwner } from "@/lib/admin/auth";
import { getOwnerCalendar, todayInGeorgia } from "@/lib/availability";
import { nightsOf } from "@/lib/ical";
import { listings, type Listing } from "@/lib/listings";
import { AdminHeader } from "./admin-header";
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
  return (
    <>
      <AdminHeader />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
        <h1 className="text-2xl font-bold">{t.home.title}</h1>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {listings.map((listing) => (
            <li key={listing.id}>
              <Suspense fallback={<Card listing={listing} />}>
                <CardWithStatus listing={listing} />
              </Suspense>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}

async function CardWithStatus({ listing }: { listing: Listing }) {
  const calendar = await getOwnerCalendar(listing.id);
  const today = todayInGeorgia();
  const taken = new Set([...calendar.blocked, ...nightsOf(calendar.feeds.flatMap((f) => f.stays))]);
  const upcoming = [...taken].filter((d) => d >= today).length;
  const status = !calendar.feeds.length ? "none" : calendar.feeds.some((f) => f.error) ? "error" : "ok";
  return <Card listing={listing} upcoming={upcoming} status={status} />;
}

function Card({
  listing,
  upcoming,
  status,
}: {
  listing: Listing;
  upcoming?: number;
  status?: "none" | "error" | "ok";
}) {
  return (
    <Link
      href={`/admin/${listing.id}`}
      className="group flex items-center gap-4 rounded-3xl border border-transparent bg-surface p-3 shadow-raise transition-shadow hover:shadow-float"
    >
      <Image
        src={listing.images[0]}
        alt=""
        width={96}
        height={96}
        className="size-20 shrink-0 rounded-2xl object-cover sm:size-24"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{listing.title.ka}</p>
        <p className="mt-0.5 text-sm text-muted">
          ${listing.priceUsd} / {t.home.perNight}
        </p>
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
      <ChevronRight className="size-5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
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

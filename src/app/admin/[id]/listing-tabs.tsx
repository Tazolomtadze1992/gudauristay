import Link from "next/link";
import { CalendarDays, ExternalLink, EyeOff, House } from "lucide-react";
import type { AdminListing } from "@/lib/listing-store";
import { t } from "../strings";

/** The apartment's name with tabs for its calendar and its details. */
export function ListingTabs({ listing, active }: { listing: AdminListing; active: "calendar" | "details" }) {
  const tab = (on: boolean) =>
    `flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors sm:flex-none sm:px-4 ${
      on ? "bg-ink text-white" : "text-muted hover:bg-subtle hover:text-ink"
    }`;

  return (
    <div>
      <h1 className="text-2xl font-bold">{listing.title.ka}</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <nav className="flex w-full gap-1 rounded-full bg-surface p-1 shadow-raise sm:w-auto">
          <Link href={`/admin/${listing.id}`} className={tab(active === "calendar")} aria-current={active === "calendar" ? "page" : undefined}>
            <CalendarDays className="size-4" />
            {t.tabs.calendar}
          </Link>
          <Link
            href={`/admin/${listing.id}/edit`}
            className={tab(active === "details")}
            aria-current={active === "details" ? "page" : undefined}
          >
            <House className="size-4" />
            {t.tabs.details}
          </Link>
        </nav>
        {listing.hidden ? (
          <span className="flex items-center gap-1 px-2 text-sm text-muted">
            <EyeOff className="size-4" />
            {t.home.hidden}
          </span>
        ) : (
          <a
            href={`/ka/stays/${listing.id}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 px-2 text-sm font-medium text-accent-ink underline-offset-4 hover:underline"
          >
            {t.tabs.view}
            <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}

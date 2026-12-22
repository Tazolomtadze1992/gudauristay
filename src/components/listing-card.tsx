"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, BedDouble, CableCar, ChevronLeft, ChevronRight, Users } from "lucide-react";
import { plural, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Listing } from "@/lib/listings";
import { formatDistance } from "@/lib/format";
import { scrollBehavior } from "@/lib/motion";
import { Price } from "./currency";

export function ListingCard({
  listing,
  lang,
  t,
  priority = false,
  query = "",
}: {
  listing: Listing;
  lang: Locale;
  t: Dictionary["stays"];
  priority?: boolean;
  /** Search params (dates, guests) to carry over to the stay page. */
  query?: string;
}) {
  const href = `/${lang}/stays/${listing.id}${query ? `?${query}` : ""}`;
  const title = listing.title[lang];
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = listing.images.length;

  function go(dir: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const next = Math.min(count - 1, Math.max(0, index + dir));
    el.scrollTo({ left: next * el.clientWidth, behavior: scrollBehavior() });
  }

  function onScroll() {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  const chevron =
    "absolute top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-float opacity-0 press hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden";

  return (
    <article className="group flex flex-col">
      {/* Arrows and dots sit beside the link, not inside it, so clicking them never opens the stay. */}
      <div className="photo-edge relative overflow-hidden rounded-2xl bg-subtle">
        <Link href={href} className="block" aria-label={title}>
          <div
            ref={track}
            onScroll={onScroll}
            // overflow-y-hidden: without it, iPhones let the photo be dragged up and down too.
            className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
          >
            {listing.images.map((src, i) => (
              <div key={src + i} className="relative h-full w-full shrink-0 snap-center">
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                  priority={priority && i === 0}
                />
              </div>
            ))}
          </div>
        </Link>

        {index > 0 && (
          <button type="button" onClick={() => go(-1)} className={`${chevron} left-2.5`} aria-label={t.prevPhoto}>
            <ChevronLeft className="size-4 [--icon-stroke:2px]" />
          </button>
        )}
        {index < count - 1 && (
          <button type="button" onClick={() => go(1)} className={`${chevron} right-2.5`} aria-label={t.nextPhoto}>
            <ChevronRight className="size-4 [--icon-stroke:2px]" />
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5">
          {listing.images.map((_, i) => (
            <span
              key={i}
              className={`size-1.5 rounded-full bg-white transition-opacity ${i === index ? "opacity-100" : "opacity-55"}`}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <p className="flex items-center gap-1.5 text-[13px] text-muted">
          <CableCar className="size-3.5" />
          {formatDistance(listing.gondolaMeters, lang)} {t.toGondola}
        </p>
        <h3 className="mt-1 text-[17px] font-semibold leading-snug text-ink">
          <Link href={href} className="hover:underline hover:underline-offset-4">
            {title}
          </Link>
        </h3>
        <div className="mt-2.5 flex items-center gap-4 text-sm text-muted">
          <span className="flex items-center gap-1.5" title={`${listing.beds} ${plural(listing.beds, t.beds, lang)}`}>
            <BedDouble className="size-4" />
            {listing.beds}
            <span className="sr-only">{plural(listing.beds, t.beds, lang)}</span>
          </span>
          <span className="flex items-center gap-1.5" title={`${listing.guests} ${plural(listing.guests, t.guests, lang)}`}>
            <Users className="size-4" />
            {listing.guests}
            <span className="sr-only">{plural(listing.guests, t.guests, lang)}</span>
          </span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <p className="text-sm text-muted">
            <Price usd={listing.priceUsd} className="text-[19px] font-bold text-ink" /> {t.perNight}
          </p>
          <Link
            href={href}
            className="group/book flex items-center gap-1 text-sm font-semibold text-accent-ink transition-colors hover:text-ink"
          >
            {t.book}
            <ArrowRight className="size-4 transition-transform group-hover/book:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

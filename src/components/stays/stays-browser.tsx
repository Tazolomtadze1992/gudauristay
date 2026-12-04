"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { plural, type Locale } from "@/i18n/config";
import { applyFilters, countActive, emptyFilters, priceBounds, type Filters } from "@/lib/filters";
import { formatDistance } from "@/lib/format";
import type { Listing } from "@/lib/listings";
import { useMoney } from "../currency";
import { ListingCard } from "../listing-card";
import { FilterModal, type FilterText } from "./filter-modal";
import { useStayParams } from "./use-stay-params";

/**
 * Stays list, wehost-style: count on the left, one Filters button on the right (everything else
 * lives in the panel), active filters as removable chips, then the card grid.
 */
export function StaysBrowser({ listings, lang, t }: { listings: Listing[]; lang: Locale; t: FilterText }) {
  const { filters, guests, cardQuery, setFilters } = useStayParams();
  const [modal, setModal] = useState(false);
  // A new key per opening resets the panel's draft to the filters currently applied.
  const [openings, setOpenings] = useState(0);
  const results = useMemo(() => applyFilters(listings, filters, guests), [listings, filters, guests]);
  const active = countActive(filters);
  const tf = t.filters;

  // Every apartment hidden (e.g. while the owner sets prices): no count, filters or grid.
  if (!listings.length) {
    return (
      <div className="mx-auto max-w-7xl">
        <h1 className="mt-12 text-[28px] font-semibold tracking-tight sm:text-[34px]">{t.stays.title}</h1>
        <p className="mt-8 rounded-3xl border border-dashed border-line px-6 py-14 text-center text-pretty text-muted">
          {t.stays.comingSoon}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mt-12 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight sm:text-[34px]">{t.stays.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {tf.count.replace("{n}", String(results.length)).replace("{stays}", plural(results.length, tf.stayForms, lang))}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOpenings((n) => n + 1);
            setModal(true);
          }}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 text-[15px] font-semibold press hover:border-line-strong"
        >
          <SlidersHorizontal className="size-[18px]" />
          {tf.filters}
          {active > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-white">{active}</span>
          )}
        </button>
      </div>

      <ActiveChips filters={filters} setFilters={setFilters} lang={lang} t={t} listings={listings} />

      {results.length ? (
        <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((l, i) => (
            <ListingCard key={l.id} listing={l} lang={lang} t={t.stays} priority={i < 4} query={cardQuery} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <p className="text-muted">{tf.noResults}</p>
          <button
            type="button"
            onClick={() => setFilters(emptyFilters)}
            className="mt-5 h-11 rounded-full bg-accent px-5 text-[15px] font-semibold text-white press hover:bg-accent-strong"
          >
            {tf.clearFilters}
          </button>
        </div>
      )}

      <FilterModal
        key={openings}
        open={modal}
        onClose={() => setModal(false)}
        filters={filters}
        onApply={setFilters}
        listings={listings}
        guests={guests}
        lang={lang}
        t={t}
      />
    </div>
  );
}

function ActiveChips({
  filters,
  setFilters,
  lang,
  t,
  listings,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  lang: Locale;
  t: FilterText;
  listings: Listing[];
}) {
  const money = useMoney();
  const tf = t.filters;
  const bounds = priceBounds(listings);
  const chips: { key: string; label: string; clear: Partial<Filters> }[] = [];
  if (filters.min || filters.max)
    chips.push({
      key: "price",
      label: `${money.formatUsd(filters.min ?? bounds.min)} – ${money.formatUsd(filters.max ?? bounds.max)}`,
      clear: { min: undefined, max: undefined },
    });
  if (filters.bedrooms)
    chips.push({ key: "bedrooms", label: `${filters.bedrooms}+ ${plural(filters.bedrooms, t.stays.bedrooms, lang)}`, clear: { bedrooms: 0 } });
  if (filters.gondola)
    chips.push({ key: "gondola", label: tf.gondolaWithin.replace("{distance}", formatDistance(filters.gondola, lang)), clear: { gondola: 0 } });
  for (const a of filters.amenities)
    chips.push({ key: a, label: t.amenities[a], clear: { amenities: filters.amenities.filter((x) => x !== a) } });

  if (!chips.length) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => setFilters({ ...filters, ...c.clear })}
          className="hit-area flex h-9 items-center gap-1.5 rounded-full bg-accent-soft pl-3.5 pr-2.5 text-sm font-medium text-accent-ink press hover:bg-accent/15"
          aria-label={`${tf.remove}: ${c.label}`}
        >
          {c.label}
          <X className="size-3.5" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => setFilters({ ...emptyFilters, sort: filters.sort })}
        className="ml-1 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
      >
        {tf.clearAll}
      </button>
    </div>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import { plural, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import {
  applyFilters,
  emptyFilters,
  filterAmenities,
  gondolaSteps,
  priceBounds,
  sorts,
  type Filters,
} from "@/lib/filters";
import { formatDistance } from "@/lib/format";
import type { Listing } from "@/lib/listings";
import { amenityIcons } from "../stay/amenities";
import { Dialog } from "../ui/dialog";
import { PriceRange } from "./price-range";

export type FilterText = Pick<Dictionary, "filters" | "amenities" | "stays">;

const PREVIEW_AMENITIES = 5;

/**
 * Edits a draft; nothing changes on the page until "Show N stays" is pressed.
 * Give it a new `key` each time it opens so the draft starts from the current filters.
 */
export function FilterModal({
  open,
  onClose,
  filters,
  onApply,
  listings,
  guests,
  lang,
  t,
}: {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  onApply: (f: Filters) => void;
  listings: Listing[];
  guests: number;
  lang: Locale;
  t: FilterText;
}) {
  const tf = t.filters;
  const [draft, setDraft] = useState(filters);
  const [allAmenities, setAllAmenities] = useState(false);
  const set = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));
  const toggleAmenity = (a: (typeof filterAmenities)[number]) =>
    set({ amenities: draft.amenities.includes(a) ? draft.amenities.filter((x) => x !== a) : [...draft.amenities, a] });

  const n = applyFilters(listings, draft, guests).length;
  const showLabel = tf.show.replace("{n}", String(n)).replace("{stays}", plural(n, tf.stayForms, lang));
  const clean = JSON.stringify({ ...draft, sort: "recommended" }) === JSON.stringify(emptyFilters);
  const shown = allAmenities ? filterAmenities : filterAmenities.slice(0, PREVIEW_AMENITIES);
  const hidden = filterAmenities.length - PREVIEW_AMENITIES;

  return (
    <Dialog open={open} onClose={onClose} label={tf.filters} className="w-[680px]">
      <header className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center border-b border-line px-3 pb-2 pt-1 sm:py-2">
        <span />
        <h2 className="text-center font-semibold">{tf.filters}</h2>
        <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full press hover:bg-subtle" aria-label={tf.close}>
          <X className="size-5" />
        </button>
      </header>

      <div className="min-h-0 flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-6">
        <Section title={tf.sort}>
          <label className="relative block">
            <span className="sr-only">{tf.sort}</span>
            <select
              value={draft.sort}
              onChange={(e) => set({ sort: e.target.value as Filters["sort"] })}
              className="h-12 w-full appearance-none rounded-xl border border-line-strong bg-surface px-4 text-[15px] outline-none focus:border-ink"
            >
              {sorts.map((s) => (
                <option key={s} value={s}>
                  {tf.sortOptions[s]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          </label>
        </Section>

        <Section title={tf.price}>
          <PriceRange
            bounds={priceBounds(listings)}
            prices={listings.map((l) => l.priceUsd)}
            min={draft.min}
            max={draft.max}
            onChange={(min, max) => set({ min, max })}
            t={tf}
          />
        </Section>

        <Section title={tf.amenities}>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {shown.map((a) => {
              const Icon = amenityIcons[a];
              const on = draft.amenities.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleAmenity(a)}
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border px-3 py-4 text-center text-[13px] press ${
                    on ? "border-accent bg-accent-soft text-accent-ink ring-1 ring-accent" : "border-line hover:border-line-strong"
                  }`}
                >
                  <Icon className="size-5" />
                  {t.amenities[a]}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setAllAmenities(!allAmenities)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-xl bg-subtle px-3 py-4 text-[13px] font-semibold press hover:bg-line"
            >
              {allAmenities ? tf.showLess : `+${hidden}`}
              {!allAmenities && <ArrowRight className="size-4" />}
            </button>
          </div>
        </Section>

        <Section title={tf.bedrooms}>
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((b) => (
              <Chip key={b} active={draft.bedrooms === b} onClick={() => set({ bedrooms: b })}>
                {b ? `${b}+` : tf.any}
              </Chip>
            ))}
          </div>
        </Section>

        <Section title={tf.gondola}>
          <div className="flex flex-wrap gap-2">
            {[0, ...gondolaSteps].map((m) => (
              <Chip key={m} active={draft.gondola === m} onClick={() => set({ gondola: m })}>
                {m ? tf.gondolaWithin.replace("{distance}", formatDistance(m, lang)) : tf.any}
              </Chip>
            ))}
          </div>
        </Section>
      </div>

      <footer className="flex items-center justify-between gap-4 border-t border-line px-6 py-4">
        <button
          type="button"
          disabled={clean}
          onClick={() => setDraft({ ...emptyFilters, sort: draft.sort })}
          className="text-[15px] font-semibold text-muted hover:text-ink disabled:cursor-default disabled:text-muted/40"
        >
          {tf.clearAll}
        </button>
        <button
          type="button"
          onClick={() => {
            onApply(draft);
            onClose();
          }}
          className="h-12 rounded-full bg-accent px-6 text-[15px] font-semibold text-white press hover:bg-accent-strong"
        >
          {showLabel}
        </button>
      </footer>
    </Dialog>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-7">
      <h3 className="text-xl font-semibold">{title}</h3>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[15px] press ${
        active ? "border-ink bg-ink text-white" : "border-line hover:border-line-strong"
      }`}
    >
      {children}
    </button>
  );
}

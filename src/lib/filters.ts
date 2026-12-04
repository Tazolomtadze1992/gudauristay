import type { Amenity, Listing } from "./listings";

export const sorts = ["recommended", "priceAsc", "priceDesc", "gondola"] as const;
export type Sort = (typeof sorts)[number];

/** Gondola distance options, in metres (0 = any). */
export const gondolaSteps = [100, 300, 500] as const;

/** Amenities worth filtering by — the ones not every apartment has, most wanted first. */
export const filterAmenities: Amenity[] = [
  "fireplace", "mountainView", "balcony", "parking", "washer", "dishwasher", "elevator",
  "bathtub", "crib", "workspace", "coffee", "microwave", "iron", "firstAid",
];

export type Filters = {
  sort: Sort;
  /** Nightly price bounds in USD; undefined = open-ended. */
  min?: number;
  max?: number;
  bedrooms: number;
  /** Max metres to the gondola; 0 = any. */
  gondola: number;
  amenities: Amenity[];
};

export const emptyFilters: Filters = { sort: "recommended", bedrooms: 0, gondola: 0, amenities: [] };

const KEYS = ["sort", "min", "max", "bedrooms", "gondola", "amenities"];

const num = (v: string | null) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
};

export function parseFilters(sp: URLSearchParams): Filters {
  const sort = sp.get("sort") as Sort;
  return {
    sort: sorts.includes(sort) ? sort : "recommended",
    min: num(sp.get("min")) || undefined,
    max: num(sp.get("max")) || undefined,
    bedrooms: num(sp.get("bedrooms")),
    gondola: num(sp.get("gondola")),
    amenities: (sp.get("amenities") ?? "").split(",").filter((a): a is Amenity => filterAmenities.includes(a as Amenity)),
  };
}

/** Returns a copy of `sp` with the filter keys replaced by `f` (other keys, like dates, are kept). */
export function withFilters(sp: URLSearchParams, f: Filters): URLSearchParams {
  const next = new URLSearchParams(sp);
  KEYS.forEach((k) => next.delete(k));
  if (f.sort !== "recommended") next.set("sort", f.sort);
  if (f.min) next.set("min", String(f.min));
  if (f.max) next.set("max", String(f.max));
  if (f.bedrooms) next.set("bedrooms", String(f.bedrooms));
  if (f.gondola) next.set("gondola", String(f.gondola));
  if (f.amenities.length) next.set("amenities", f.amenities.join(","));
  return next;
}

export function applyFilters(list: Listing[], f: Filters, guests: number): Listing[] {
  const out = list.filter(
    (l) =>
      l.guests >= guests &&
      (!f.min || l.priceUsd >= f.min) &&
      (!f.max || l.priceUsd <= f.max) &&
      l.bedrooms >= f.bedrooms &&
      (!f.gondola || l.gondolaMeters <= f.gondola) &&
      f.amenities.every((a) => l.amenities.includes(a)),
  );
  if (f.sort === "priceAsc") out.sort((a, b) => a.priceUsd - b.priceUsd);
  if (f.sort === "priceDesc") out.sort((a, b) => b.priceUsd - a.priceUsd);
  if (f.sort === "gondola") out.sort((a, b) => a.gondolaMeters - b.gondolaMeters);
  return out;
}

/** How many filters are on (sort doesn't count), for the badge on the Filters button. */
export function countActive(f: Filters): number {
  return (
    (f.min || f.max ? 1 : 0) +
    (f.bedrooms ? 1 : 0) +
    (f.gondola ? 1 : 0) +
    f.amenities.length
  );
}

/** Slider range: all prices rounded out to the nearest 10 USD. */
export function priceBounds(list: Listing[]) {
  const prices = list.map((l) => l.priceUsd);
  if (!prices.length) return { min: 0, max: 0 };
  return { min: Math.floor(Math.min(...prices) / 10) * 10, max: Math.ceil(Math.max(...prices) / 10) * 10 };
}

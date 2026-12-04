import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { locales } from "@/i18n/config";
import { sampleListings, type Listing, type Text } from "./listings";
import { serviceClient } from "./supabase/service";

/** Cache tag for every apartment; the admin panel clears it on each save. */
export const listingsTag = "listings";

/** An apartment as the admin panel sees it: hidden ones included. */
export type AdminListing = Listing & { hidden: boolean; position: number };

export type ListingData = Omit<Listing, "id">;

type Row = { id: string; position: number; hidden: boolean; data: Partial<ListingData> };

/** A language the owner left empty shows the first filled one: English, then Georgian, then Russian. */
function fillText(text: Partial<Text> | undefined): Text {
  const t = text ?? {};
  const fallback = t.en?.trim() || t.ka?.trim() || t.ru?.trim() || "";
  return Object.fromEntries(locales.map((l) => [l, t[l]?.trim() || fallback])) as Text;
}

function fillLines(lines: Partial<Record<keyof Text, string[]>> | undefined): Record<keyof Text, string[]> {
  const t = lines ?? {};
  const clean = (l?: string[]) => (l ?? []).map((s) => s.trim()).filter(Boolean);
  const fallback = [t.en, t.ka, t.ru].map(clean).find((l) => l.length) ?? [];
  return Object.fromEntries(locales.map((l) => [l, clean(t[l]).length ? clean(t[l]) : fallback])) as Record<
    keyof Text,
    string[]
  >;
}

function toListing(row: Row): AdminListing {
  const d = row.data;
  return {
    id: row.id,
    hidden: row.hidden,
    position: row.position,
    title: fillText(d.title),
    description: fillText(d.description),
    highlights: fillLines(d.highlights),
    priceUsd: d.priceUsd ?? 0,
    bedrooms: d.bedrooms ?? 1,
    beds: d.beds ?? 1,
    bathrooms: d.bathrooms ?? 1,
    guests: d.guests ?? 2,
    gondolaMeters: d.gondolaMeters ?? 0,
    location: d.location ?? gudauriCentre,
    amenities: d.amenities ?? [],
    images: d.images ?? [],
  };
}

/** New Gudauri, by the gondola: where a new apartment's pin starts. */
export const gudauriCentre = { lat: 42.4628, lng: 44.4728 };

async function readAll(): Promise<AdminListing[]> {
  const db = serviceClient();
  // No database on this machine: show the sample apartments so the site still works.
  if (!db) return sampleListings.map((l, position) => ({ ...l, hidden: false, position }));
  const { data, error } = await db
    .from("listings")
    .select("id,position,hidden,data")
    .order("position")
    .order("created_at");
  if (error) throw new Error(`listings: ${error.message}`);
  return (data as Row[]).map(toListing);
}

function publicListing(listing: AdminListing): Listing {
  const { hidden, position, ...rest } = listing;
  void hidden;
  void position;
  return rest;
}

/** Apartments shown on the site, in the owner's order. Cached until the owner changes something. */
export async function getListings(): Promise<Listing[]> {
  "use cache: remote";
  cacheTag(listingsTag);
  // Shared by all of Vercel's servers, so a save clears it everywhere at once. `stale: 30` keeps
  // visitors' browsers from reusing an old copy for more than 30 seconds; the hourly refresh is
  // only a safety net, since saving in the admin panel clears it straight away.
  cacheLife({ stale: 30, revalidate: 3600, expire: 2592000 });
  return (await readAll()).filter((l) => !l.hidden).map(publicListing);
}

/** One apartment for the site; undefined if it doesn't exist or is hidden. */
export async function getListing(id: string): Promise<Listing | undefined> {
  return (await getListings()).find((l) => l.id === id);
}

/** Every apartment, hidden ones too, always fresh. For the admin panel. */
export const getAdminListings = readAll;

export async function getAdminListing(id: string): Promise<AdminListing | undefined> {
  return (await readAll()).find((l) => l.id === id);
}

export type StoredTexts = { title: Text; description: Text; highlights: Text };

/**
 * The texts exactly as the owner typed them, for the edit screen: an empty language stays empty
 * there (the site fills it in), and highlights are one per line.
 */
export async function getStoredTexts(id: string): Promise<StoredTexts | undefined> {
  const db = serviceClient();
  const raw = db
    ? ((await db.from("listings").select("data").eq("id", id).maybeSingle()).data?.data as Partial<ListingData> | undefined)
    : sampleListings.find((l) => l.id === id);
  if (!raw) return undefined;
  const each = (fn: (l: (typeof locales)[number]) => string) => Object.fromEntries(locales.map((l) => [l, fn(l)])) as Text;
  return {
    title: each((l) => raw.title?.[l] ?? ""),
    description: each((l) => raw.description?.[l] ?? ""),
    highlights: each((l) => (raw.highlights?.[l] ?? []).join("\n")),
  };
}

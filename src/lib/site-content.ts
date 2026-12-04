import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { services } from "./services";
import { defaultContacts, type Contacts } from "./site";
import { photoSlots, siteSections, type Pair, type TextValue } from "./site-fields";
import { serviceClient } from "./supabase/service";

/** Cache tag for contacts, texts and photos; the admin panel clears it on each save. */
export const siteTag = "site";

/** Changed texts only: dictionary path → language → value. */
export type TextOverrides = Record<string, Partial<Record<Locale, TextValue>>>;
/** Changed photo slots only: slot key → image URLs. */
export type PhotoOverrides = Record<string, string[]>;

const unsplash = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

/** Placeholder photos, used until the owner uploads his own. */
export const defaultPhotos: Record<string, string[]> = {
  hero: [unsplash("1418985991508-e47386d96a71", 2400)],
  owners: [unsplash("1542718610-a1d656d1884c", 1400)],
  ...Object.fromEntries(services.map((s) => [`service.${s.key}`, s.images])),
};

type Stored = { contacts: Partial<Contacts>; texts: TextOverrides; photos: PhotoOverrides };

async function readStored(): Promise<Stored> {
  const empty: Stored = { contacts: {}, texts: {}, photos: {} };
  const db = serviceClient();
  if (!db) return empty;
  const { data, error } = await db.from("site_content").select("key,data");
  if (error) {
    // The site keeps working on the defaults if the table can't be read.
    console.error("site_content:", error.message);
    return empty;
  }
  for (const row of data as { key: keyof Stored; data: never }[]) empty[row.key] = row.data;
  return empty;
}

/** Everything the owner changed, cached until he saves again. */
export async function getStoredSiteContent(): Promise<Stored> {
  "use cache: remote";
  cacheTag(siteTag);
  // Shared by all of Vercel's servers, so a save clears it everywhere at once. `stale: 30` keeps
  // visitors' browsers from reusing an old copy for more than 30 seconds; the hourly refresh is
  // only a safety net, since saving in the admin panel clears it straight away.
  cacheLife({ stale: 30, revalidate: 3600, expire: 2592000 });
  return readStored();
}

/** The owner's contact details, falling back to the placeholders for anything he left empty. */
export async function getContacts(): Promise<Contacts> {
  const { contacts } = await getStoredSiteContent();
  return { ...defaultContacts, ...contacts };
}

/** Photos for every slot: the owner's if he set any, else the placeholders. */
export async function getSitePhotos(): Promise<Record<string, string[]>> {
  const { photos } = await getStoredSiteContent();
  const out: Record<string, string[]> = {};
  for (const key of Object.keys(photoSlots)) out[key] = photos[key]?.length ? photos[key] : (defaultPhotos[key] ?? []);
  return out;
}

/* ------------------------------------------------------------------ texts */

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}

function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split(".");
  let o = obj;
  for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
  o[keys.at(-1)!] = value;
}

const isPair = (v: unknown): v is Pair =>
  !!v && typeof v === "object" && typeof (v as Pair).title === "string" && typeof (v as Pair).text === "string";

/** Whether `value` has the same shape as the dictionary's own value, so a bad save can't break a page. */
export function sameShape(base: unknown, value: unknown): value is TextValue {
  if (typeof base === "string") return typeof value === "string";
  if (!Array.isArray(base) || !Array.isArray(value)) return false;
  if (base.every((x) => typeof x === "string")) return value.every((x) => typeof x === "string");
  if (base.every(isPair)) return value.every(isPair);
  return false;
}

const editablePaths = new Set(siteSections.flatMap((s) => s.texts.map((t) => t.path)));

/** The dictionary with the owner's text changes for this language laid over it. */
export function applyTextOverrides(dict: Dictionary, locale: Locale, texts: TextOverrides): Dictionary {
  const entries = Object.entries(texts).filter(([path, byLang]) => editablePaths.has(path) && byLang[locale] !== undefined);
  if (!entries.length) return dict;
  const out = structuredClone(dict) as unknown as Record<string, unknown>;
  for (const [path, byLang] of entries) {
    const value = byLang[locale];
    if (sameShape(getPath(out, path), value)) setPath(out, path, value);
  }
  return out as unknown as Dictionary;
}

/** Built-in dictionaries, unchanged by the owner's edits: the defaults the admin compares against. */
export async function baseDictionaries(): Promise<Record<Locale, Dictionary>> {
  const [en, ka, ru] = await Promise.all([
    import("@/i18n/dictionaries/en").then((m) => m.default),
    import("@/i18n/dictionaries/ka").then((m) => m.default),
    import("@/i18n/dictionaries/ru").then((m) => m.default),
  ]);
  return { en, ka, ru };
}

/* ------------------------------------------------------------------ admin */

export type SectionValues = {
  /** path → language → current value (the owner's, or the default). */
  texts: Record<string, Record<Locale, TextValue>>;
  /** slot key → current photos. */
  photos: Record<string, string[]>;
};

/** Current values of one admin section, read fresh (not cached). */
export async function getSectionValues(id: string): Promise<SectionValues | undefined> {
  const section = siteSections.find((s) => s.id === id);
  if (!section) return undefined;
  const [stored, base] = await Promise.all([readStored(), baseDictionaries()]);
  const texts: SectionValues["texts"] = {};
  for (const f of section.texts) {
    texts[f.path] = Object.fromEntries(
      locales.map((l) => {
        const own = stored.texts[f.path]?.[l];
        const def = getPath(base[l], f.path);
        return [l, own !== undefined && sameShape(def, own) ? own : (def as TextValue)];
      }),
    ) as Record<Locale, TextValue>;
  }
  const photos: SectionValues["photos"] = {};
  for (const p of section.photos) photos[p.key] = stored.photos[p.key]?.length ? stored.photos[p.key] : (defaultPhotos[p.key] ?? []);
  return { texts, photos };
}

/** Current contact details, read fresh (not cached). */
export async function getContactsFresh(): Promise<Contacts> {
  return { ...defaultContacts, ...(await readStored()).contacts };
}

export { readStored as readStoredSiteContent };

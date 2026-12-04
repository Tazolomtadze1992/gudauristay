"use server";

import { randomUUID } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { requireOwner } from "@/lib/admin/auth";
import { availabilityTag } from "@/lib/availability";
import {
  getAdminListing,
  getAdminListings,
  gudauriCentre,
  listingsTag,
  type ListingData,
} from "@/lib/listing-store";
import { amenityKeys, type Amenity } from "@/lib/listings";
import { slugify } from "@/lib/slug";
import { supabaseUrl } from "@/lib/supabase/env";
import { serviceClient } from "@/lib/supabase/service";
import { translateFromGeorgian } from "@/lib/translate";
import { fill, t } from "./strings";

const BUCKET = "listing-photos";
const publicPrefix = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/`;

export type EditResult = { ok: true } | { ok: false; error: string };

/** What the edit screen sends: the apartment as shown on the site, plus whether it's hidden. */
export type ListingForm = ListingData & { hidden: boolean };

function db() {
  const client = serviceClient();
  if (!client) throw new Error("Database not connected");
  return client;
}

/* ------------------------------------------------------------------ create */

export type CreateState = { name?: string; error?: string };

/** Makes a hidden apartment from just its Georgian name, then opens its edit screen. */
export async function createListing(
  _prev: CreateState,
  form: FormData,
): Promise<CreateState> {
  await requireOwner();
  const name = String(form.get("name") ?? "")
    .trim()
    .slice(0, 120);
  if (!name) return { name, error: t.create.empty };

  let id: string;
  try {
    const all = await getAdminListings();
    const base = slugify(name) || "apartment";
    id = base;
    // These are admin pages, so an apartment can't take those addresses.
    const taken = (x: string) =>
      ["new", "site", "account"].includes(x) || all.some((l) => l.id === x);
    for (let n = 2; taken(id); n++) id = `${base}-${n}`;

    const data: ListingData = {
      title: { ka: name, en: "", ru: "" },
      description: { ka: "", en: "", ru: "" },
      highlights: { ka: [], en: [], ru: [] },
      priceUsd: 0,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      guests: 2,
      gondolaMeters: 0,
      location: gudauriCentre,
      amenities: [],
      images: [],
    };
    const position = Math.max(-1, ...all.map((l) => l.position)) + 1;
    const { error } = await db()
      .from("listings")
      .insert({ id, position, hidden: true, data });
    if (error) throw error;
    updateTag(listingsTag);
  } catch (e) {
    console.error("Apartment not created:", e);
    return { name, error: t.create.failed };
  }
  redirect(`/admin/${id}/edit`);
}

/* ------------------------------------------------------------------ order */

/**
 * Saves the order of the apartments list (drag, or the ↑ / ↓ buttons); the site shows apartments
 * in this order. `ids` is every apartment, first to last; positions are renumbered 0, 1, 2…
 */
export async function reorderListings(ids: string[]): Promise<EditResult> {
  await requireOwner();
  try {
    const all = await getAdminListings();
    const known = new Set(all.map((l) => l.id));
    // Someone added or deleted an apartment meanwhile: refuse rather than guess.
    if (
      ids.length !== all.length ||
      new Set(ids).size !== ids.length ||
      !ids.every((id) => known.has(id))
    ) {
      refresh();
      return { ok: false, error: t.home.moveFailed };
    }
    const was = new Map(all.map((l) => [l.id, l.position]));
    const changed = ids
      .map((id, position) => ({ id, position }))
      .filter(({ id, position }) => was.get(id) !== position);
    const results = await Promise.all(
      changed.map(({ id, position }) =>
        db().from("listings").update({ position }).eq("id", id),
      ),
    );
    const failed = results.find((r) => r.error);
    if (failed) throw failed.error;
    updateTag(listingsTag);
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("Apartments not reordered:", e);
    refresh();
    return { ok: false, error: t.home.moveFailed };
  }
}

/* ------------------------------------------------------------------ save */

const int = (v: unknown) =>
  typeof v === "number" && Number.isInteger(v) ? v : NaN;
const inRange = (v: number, min: number, max: number) => v >= min && v <= max;
const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/** Checks and cleans everything the edit screen sent; returns an error the owner can act on. */
function clean(
  form: ListingForm,
): { data: ListingData; hidden: boolean } | { error: string } {
  const pick = <T>(fn: (l: Locale) => T) =>
    Object.fromEntries(locales.map((l) => [l, fn(l)])) as Record<Locale, T>;
  const title = pick((l) => text(form.title?.[l], 120));
  const description = pick((l) => text(form.description?.[l], 2000));
  const highlights = pick((l) =>
    (Array.isArray(form.highlights?.[l]) ? form.highlights[l] : [])
      .map((s) => text(s, 300))
      .filter(Boolean)
      .slice(0, 20),
  );
  const hidden = form.hidden !== false;

  if (!locales.some((l) => title[l])) return { error: t.edit.needTitle };

  const priceUsd = int(form.priceUsd);
  if (!inRange(priceUsd, hidden ? 0 : 1, 10_000))
    return { error: t.edit.badPrice };

  const numbers = [
    ["guests", t.edit.guests, 1, 50],
    ["bedrooms", t.edit.bedrooms, 0, 20],
    ["beds", t.edit.beds, 1, 50],
    ["bathrooms", t.edit.bathrooms, 0, 20],
    ["gondolaMeters", t.edit.gondola, 0, 50_000],
  ] as const;
  for (const [key, label, min, max] of numbers) {
    if (!inRange(int(form[key]), min, max))
      return { error: fill(t.edit.badNumber, { field: label }) };
  }

  const { lat, lng } = form.location ?? {};
  // Roughly Georgia, so a slip of the finger can't put the apartment in the sea.
  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !inRange(lat, 41, 43.7) ||
    !inRange(lng, 39.9, 46.8)
  ) {
    return { error: fill(t.edit.badNumber, { field: t.edit.location }) };
  }

  const images = (Array.isArray(form.images) ? form.images : [])
    .filter(
      (u): u is string => typeof u === "string" && u.startsWith("https://"),
    )
    .slice(0, 40);
  if (!hidden && !images.length) return { error: t.edit.needPhoto };

  const amenities = (
    Array.isArray(form.amenities) ? form.amenities : []
  ).filter((a): a is Amenity => (amenityKeys as readonly string[]).includes(a));

  return {
    hidden,
    data: {
      title,
      description,
      highlights,
      priceUsd,
      guests: form.guests,
      bedrooms: form.bedrooms,
      beds: form.beds,
      bathrooms: form.bathrooms,
      gondolaMeters: form.gondolaMeters,
      location: {
        lat: Math.round(lat * 1e6) / 1e6,
        lng: Math.round(lng * 1e6) / 1e6,
      },
      amenities: [...new Set(amenities)],
      images,
    },
  };
}

/** Our own uploaded photos (not outside links) as storage paths, e.g. "studio/1f2e….jpg". */
const ownPhotoPaths = (urls: string[]) =>
  urls
    .filter((u) => u.startsWith(publicPrefix))
    .map((u) => decodeURIComponent(u.slice(publicPrefix.length)));

export async function saveListing(
  id: string,
  form: ListingForm,
): Promise<EditResult> {
  await requireOwner();
  const result = clean(form);
  if ("error" in result) return { ok: false, error: result.error };
  try {
    const before = await getAdminListing(id);
    if (!before) throw new Error("Unknown apartment");
    const { error } = await db()
      .from("listings")
      .update({
        data: result.data,
        hidden: result.hidden,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) throw error;

    // Photos the owner took out are deleted from storage too.
    const removed = ownPhotoPaths(
      before.images.filter((u) => !result.data.images.includes(u)),
    );
    if (removed.length) {
      const { error: storageError } = await db()
        .storage.from(BUCKET)
        .remove(removed);
      if (storageError) console.error("Old photos not deleted:", storageError);
    }

    updateTag(listingsTag);
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("Apartment not saved:", e);
    return { ok: false, error: t.edit.failed };
  }
}

/* ------------------------------------------------------------------ photos */

export type UploadTarget =
  { ok: true; path: string; token: string; url: string } | { ok: false };

/**
 * A one-time link to upload one photo straight from the owner's phone to storage (photos are too
 * big to pass through the server). The photo is only used once the apartment is saved.
 */
export async function photoUploadTarget(id: string): Promise<UploadTarget> {
  await requireOwner();
  try {
    if (!(await getAdminListing(id))) throw new Error("Unknown apartment");
    const path = `${id}/${randomUUID()}.jpg`;
    const bucket = db().storage.from(BUCKET);
    const { data, error } = await bucket.createSignedUploadUrl(path);
    if (error) throw error;
    return {
      ok: true,
      path: data.path,
      token: data.token,
      url: bucket.getPublicUrl(data.path).data.publicUrl,
    };
  } catch (e) {
    console.error("Upload link not made:", e);
    return { ok: false };
  }
}

/* ------------------------------------------------------------------ translate */

export type Texts = {
  title: string;
  description: string;
  highlights: string[];
};
export type TranslateResult =
  { ok: true; en: Texts; ru: Texts } | { ok: false; error: string };

/** Drafts the English and Russian texts from the Georgian ones, for the owner to check. */
export async function translateTexts(ka: Texts): Promise<TranslateResult> {
  await requireOwner();
  const source = [
    text(ka.title, 120),
    text(ka.description, 2000),
    ...ka.highlights.map((h) => text(h, 300)).slice(0, 20),
  ];
  if (!source.some(Boolean)) return { ok: false, error: t.edit.translateEmpty };
  try {
    const [en, ru] = await Promise.all([
      translateFromGeorgian(source, "en"),
      translateFromGeorgian(source, "ru"),
    ]);
    const unpack = ([title, description, ...highlights]: string[]): Texts => ({
      title,
      description,
      highlights,
    });
    return { ok: true, en: unpack(en), ru: unpack(ru) };
  } catch (e) {
    console.error("Translation failed:", e);
    return { ok: false, error: t.edit.translateFailed };
  }
}

/* ------------------------------------------------------------------ delete */

/** Deletes the apartment with its photos and calendar. Asked twice on screen first. */
export async function deleteListing(id: string): Promise<EditResult> {
  await requireOwner();
  try {
    const client = db();
    for (const table of ["calendar_days", "calendar_feeds"]) {
      const { error } = await client.from(table).delete().eq("listing_id", id);
      if (error) throw error;
    }
    const { error } = await client.from("listings").delete().eq("id", id);
    if (error) throw error;

    const bucket = client.storage.from(BUCKET);
    const { data: files } = await bucket.list(id, { limit: 1000 });
    if (files?.length) await bucket.remove(files.map((f) => `${id}/${f.name}`));

    updateTag(listingsTag);
    updateTag(availabilityTag(id));
  } catch (e) {
    console.error("Apartment not deleted:", e);
    return { ok: false, error: t.edit.removeFailed };
  }
  redirect("/admin");
}

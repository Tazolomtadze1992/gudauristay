"use server";

import { randomUUID } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { locales, type Locale } from "@/i18n/config";
import { requireOwner } from "@/lib/admin/auth";
import type { Contacts } from "@/lib/site";
import {
  baseDictionaries,
  defaultPhotos,
  getPath,
  readStoredSiteContent,
  sameShape,
  siteTag,
  type PhotoOverrides,
  type TextOverrides,
} from "@/lib/site-content";
import { getSiteSection, type TextValue } from "@/lib/site-fields";
import { supabaseUrl } from "@/lib/supabase/env";
import { serviceClient } from "@/lib/supabase/service";

const BUCKET = "listing-photos";
const publicPrefix = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/`;

export type SiteSaveResult = { ok: true } | { ok: false; error: string };

function db() {
  const client = serviceClient();
  if (!client) throw new Error("Database not connected");
  return client;
}

async function write(key: "contacts" | "texts" | "photos", data: unknown) {
  const { error } = await db().from("site_content").upsert({ key, data, updated_at: new Date().toISOString() });
  if (error) throw error;
}

function done() {
  updateTag(siteTag);
  refresh();
}

/* ------------------------------------------------------------------ contacts */

const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** Saves the contact details and transfer prices. Empty fields fall back to nothing (hidden). */
export async function saveContacts(form: Contacts): Promise<SiteSaveResult> {
  await requireOwner();
  const handle = (v: unknown) => clip(v, 60).replace(/^@/, "").replace(/^https?:\/\/[^/]+\//, "").replace(/\/$/, "");
  const price = (v: unknown) => Math.round(Number(v));
  const c: Contacts = {
    phone: clip(form.phone, 40),
    email: clip(form.email, 120),
    whatsapp: clip(form.whatsapp, 30).replace(/\D/g, ""),
    telegram: handle(form.telegram),
    instagram: handle(form.instagram),
    facebook: handle(form.facebook),
    transferOneWay: price(form.transferOneWay),
    transferRoundTrip: price(form.transferRoundTrip),
  };
  if (!c.phone.replace(/\D/g, "")) return { ok: false, error: "შეიყვანეთ ტელეფონის ნომერი." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return { ok: false, error: "შეიყვანეთ სწორი ელფოსტა." };
  if (c.whatsapp && c.whatsapp.length < 8) return { ok: false, error: "WhatsApp-ის ნომერი ქვეყნის კოდით შეიყვანეთ, მაგ. 995555123456." };
  for (const p of [c.transferOneWay, c.transferRoundTrip]) {
    if (!Number.isFinite(p) || p < 0 || p > 10000) return { ok: false, error: "ტრანსფერის ფასი 0-დან 10 000 დოლარამდე უნდა იყოს." };
  }
  try {
    await write("contacts", c);
    done();
    return { ok: true };
  } catch (e) {
    console.error("Contacts not saved:", e);
    return { ok: false, error: "ვერ შეინახა. სცადეთ თავიდან." };
  }
}

/* ------------------------------------------------------------------ sections */

export type SectionForm = {
  /** path → language → value, for the section's text fields. */
  texts: Record<string, Partial<Record<Locale, TextValue>>>;
  /** slot key → photo URLs, in order. */
  photos: Record<string, string[]>;
};

/** Cleans one value: trims, drops empty list items, caps lengths. */
function cleanValue(v: TextValue): TextValue {
  if (typeof v === "string") return v.trim().slice(0, 4000);
  if (v.every((x) => typeof x === "string")) return (v as string[]).map((s) => s.trim().slice(0, 1000)).filter(Boolean).slice(0, 30);
  return (v as { title: string; text: string }[])
    .map((p) => ({ title: String(p.title ?? "").trim().slice(0, 200), text: String(p.text ?? "").trim().slice(0, 1000) }))
    .filter((p) => p.title || p.text)
    .slice(0, 20);
}

/**
 * Saves one section of /admin/site. Only values that differ from the built-in text are stored, so
 * an empty or untouched field shows the default. Photos removed here are deleted from storage.
 */
export async function saveSiteSection(id: string, form: SectionForm): Promise<SiteSaveResult> {
  await requireOwner();
  const section = getSiteSection(id);
  if (!section) return { ok: false, error: "უცნობი განყოფილება." };
  try {
    const [stored, base] = await Promise.all([readStoredSiteContent(), baseDictionaries()]);

    const texts: TextOverrides = { ...stored.texts };
    for (const f of section.texts) {
      const byLang: Partial<Record<Locale, TextValue>> = {};
      for (const l of locales) {
        const def = getPath(base[l], f.path);
        const raw = form.texts[f.path]?.[l];
        if (raw === undefined || !sameShape(def, raw)) continue;
        const value = cleanValue(raw);
        const empty = typeof value === "string" ? !value : !value.length;
        if (!empty && JSON.stringify(value) !== JSON.stringify(def)) byLang[l] = value;
      }
      if (Object.keys(byLang).length) texts[f.path] = byLang;
      else delete texts[f.path];
    }

    const photos: PhotoOverrides = { ...stored.photos };
    const removed: string[] = [];
    for (const slot of section.photos) {
      const before = photos[slot.key] ?? [];
      const list = (form.photos[slot.key] ?? []).filter((u) => typeof u === "string" && /^https:\/\//.test(u)).slice(0, slot.max);
      const isDefault = JSON.stringify(list) === JSON.stringify(defaultPhotos[slot.key] ?? []);
      if (list.length && !isDefault) photos[slot.key] = list;
      else delete photos[slot.key];
      removed.push(...before.filter((u) => !list.includes(u)));
    }

    await write("texts", texts);
    await write("photos", photos);

    const own = removed.filter((u) => u.startsWith(publicPrefix)).map((u) => decodeURIComponent(u.slice(publicPrefix.length)));
    if (own.length) {
      const { error } = await db().storage.from(BUCKET).remove(own);
      if (error) console.error("Old site photos not deleted:", error);
    }
    done();
    return { ok: true };
  } catch (e) {
    console.error("Site section not saved:", e);
    return { ok: false, error: "ვერ შეინახა. სცადეთ თავიდან." };
  }
}

/* ------------------------------------------------------------------ photos */

export type SiteUploadTarget = { ok: true; path: string; token: string; url: string } | { ok: false };

/** A one-time link to upload one site photo straight from the browser to storage. */
export async function sitePhotoUploadTarget(): Promise<SiteUploadTarget> {
  await requireOwner();
  try {
    const path = `site/${randomUUID()}.jpg`;
    const bucket = db().storage.from(BUCKET);
    const { data, error } = await bucket.createSignedUploadUrl(path);
    if (error) throw error;
    return { ok: true, path: data.path, token: data.token, url: bucket.getPublicUrl(data.path).data.publicUrl };
  } catch (e) {
    console.error("Site upload link not made:", e);
    return { ok: false };
  }
}

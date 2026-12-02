"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { isAdminEmail, requireOwner } from "@/lib/admin/auth";
import { availabilityTag, feedSources, loadFeeds, todayInGeorgia, type FeedSource } from "@/lib/availability";
import { getListing } from "@/lib/listings";
import { authClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/service";
import { t } from "./strings";

/* ------------------------------------------------------------------ sign in */

export type FormState = { email?: string; error?: string };

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!isAdminEmail(email)) return { email, error: t.login.notAllowed };

  const supabase = await authClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { email, error: t.login.wrong };
  redirect("/admin");
}

/**
 * Sets the owner's password. Reached from a one-time link (see scripts/admin-link.mjs), which
 * has already signed him in, so the session proves who he is.
 */
export async function setPassword(_prev: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  const repeat = String(form.get("repeat") ?? "");
  if (password.length < 8) return { error: t.setPassword.tooShort };
  if (password !== repeat) return { error: t.setPassword.mismatch };

  const supabase = await authClient();
  const { data } = await supabase.auth.getUser();
  if (!isAdminEmail(data.user?.email)) return { error: t.setPassword.expired };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("Admin password not set:", error.message);
    return { error: t.setPassword.failed };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await authClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ calendar */

export type SaveResult = { ok: true } | { ok: false; error: string };

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

function checkListing(listingId: string) {
  if (!getListing(listingId)) throw new Error("Unknown apartment");
  const db = serviceClient();
  if (!db) throw new Error("Database not connected");
  return db;
}

/**
 * Blocks / unblocks nights or sets their price. `price: null` returns them to the normal price.
 * Rows that end up neither blocked nor priced are deleted, so the table only holds exceptions.
 */
export async function updateNights(
  listingId: string,
  days: string[],
  change: { blocked: boolean } | { price: number | null },
): Promise<SaveResult> {
  await requireOwner();
  try {
    const db = checkListing(listingId);
    const today = todayInGeorgia();
    const nights = [...new Set(days)].filter((d) => isDay(d) && d >= today).slice(0, 400);
    if (!nights.length) return { ok: true };
    if ("price" in change && change.price !== null) {
      if (!Number.isInteger(change.price) || change.price < 1 || change.price > 100_000) {
        return { ok: false, error: t.calendar.failed };
      }
    }

    const { data: existing, error: readError } = await db
      .from("calendar_days")
      .select("day,blocked,price_usd")
      .eq("listing_id", listingId)
      .in("day", nights);
    if (readError) throw readError;
    const current = new Map(
      (existing as { day: string; blocked: boolean; price_usd: number | null }[]).map((r) => [r.day, r]),
    );

    const rows = nights.map((day) => {
      const was = current.get(day);
      return {
        listing_id: listingId,
        day,
        blocked: "blocked" in change ? change.blocked : (was?.blocked ?? false),
        price_usd: "price" in change ? change.price : (was?.price_usd ?? null),
        updated_at: new Date().toISOString(),
      };
    });
    const keep = rows.filter((r) => r.blocked || r.price_usd !== null);
    const drop = rows.filter((r) => !r.blocked && r.price_usd === null).map((r) => r.day);

    if (keep.length) {
      const { error } = await db.from("calendar_days").upsert(keep);
      if (error) throw error;
    }
    if (drop.length) {
      const { error } = await db.from("calendar_days").delete().eq("listing_id", listingId).in("day", drop);
      if (error) throw error;
    }
    updateTag(availabilityTag(listingId));
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("Calendar not saved:", e);
    return { ok: false, error: t.calendar.failed };
  }
}

/** Saves (or with an empty url, removes) the Airbnb / Booking.com calendar link, then reads it. */
export async function saveFeed(listingId: string, source: FeedSource, url: string): Promise<SaveResult> {
  await requireOwner();
  try {
    const db = checkListing(listingId);
    if (!feedSources.includes(source)) throw new Error("Unknown source");
    const link = url.trim();

    if (!link) {
      const { error } = await db.from("calendar_feeds").delete().eq("listing_id", listingId).eq("source", source);
      if (error) throw error;
    } else {
      let parsed: URL;
      try {
        parsed = new URL(link);
      } catch {
        return { ok: false, error: t.sync.badUrl };
      }
      if (parsed.protocol !== "https:") return { ok: false, error: t.sync.badUrl };
      const { error } = await db
        .from("calendar_feeds")
        .upsert({ listing_id: listingId, source, url: parsed.toString(), synced_at: null, error: null });
      if (error) throw error;
      await loadFeeds(listingId, { force: true });
    }
    updateTag(availabilityTag(listingId));
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("Calendar link not saved:", e);
    return { ok: false, error: t.calendar.failed };
  }
}

/** Re-reads the Airbnb / Booking.com calendars right away. */
export async function syncNow(listingId: string): Promise<SaveResult> {
  await requireOwner();
  try {
    checkListing(listingId);
    await loadFeeds(listingId, { force: true });
    updateTag(availabilityTag(listingId));
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("Sync failed:", e);
    return { ok: false, error: t.calendar.failed };
  }
}

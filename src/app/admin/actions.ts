"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { isOwnerUser, requireOwner } from "@/lib/admin/auth";
import { availabilityTag, feedSources, loadFeeds, todayInGeorgia, type FeedSource } from "@/lib/availability";
import { getAdminListing } from "@/lib/listing-store";
import { supabasePublicKey, supabaseUrl } from "@/lib/supabase/env";
import { authClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/supabase/service";
import { t } from "./strings";

/* ------------------------------------------------------------------ sign in */

export type FormState = { email?: string; error?: string };

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");

  const supabase = await authClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { email, error: t.login.wrong };
  if (!isOwnerUser(data.user)) {
    await supabase.auth.signOut();
    return { email, error: t.login.notAllowed };
  }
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
  if (!isOwnerUser(data.user)) return { error: t.setPassword.expired };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("Admin password not set:", error.message);
    return { error: t.setPassword.failed };
  }
  redirect("/admin");
}

/* ------------------------------------------------------------------ account */

export type AccountState = { ok?: boolean; error?: string; email?: string };

/** Checks a password without touching the browser's login (a separate, throwaway client). */
async function passwordIsRight(email: string, password: string) {
  if (!password) return false;
  const probe = createClient(supabaseUrl, supabasePublicKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await probe.auth.signInWithPassword({ email, password });
  return !error;
}

/** Changes the owner's password; asks for the current one first. */
export async function changePassword(_prev: AccountState, form: FormData): Promise<AccountState> {
  const owner = await requireOwner();
  const current = String(form.get("current") ?? "");
  const password = String(form.get("password") ?? "");
  const repeat = String(form.get("repeat") ?? "");
  if (password.length < 8) return { error: t.setPassword.tooShort };
  if (password !== repeat) return { error: t.setPassword.mismatch };
  if (!(await passwordIsRight(owner.email, current))) return { error: t.account.wrongCurrent };

  const supabase = await authClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("Admin password not changed:", error.message);
    return { error: /different|same/i.test(error.message) ? t.account.samePassword : t.setPassword.failed };
  }
  return { ok: true };
}

/**
 * Changes the email the owner signs in with, straight away (no confirmation email: Supabase's free
 * email service can't reach him). Asks for his password first, and marks the account as the
 * owner's so the new address works without changing ADMIN_EMAILS.
 */
export async function changeEmail(_prev: AccountState, form: FormData): Promise<AccountState> {
  const owner = await requireOwner();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const current = String(form.get("current") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { email, error: t.account.badEmail };
  if (email === owner.email.toLowerCase()) return { email, error: t.account.sameEmail };
  if (!(await passwordIsRight(owner.email, current))) return { email, error: t.account.wrongCurrent };

  const admin = serviceClient()?.auth.admin;
  if (!admin) return { email, error: t.account.failed };
  const { error } = await admin.updateUserById(owner.id, { email, email_confirm: true, app_metadata: { owner: true } });
  if (error) {
    console.error("Admin email not changed:", error.message);
    return { email, error: /already|registered|exists/i.test(error.message) ? t.account.emailTaken : t.account.failed };
  }
  // The login cookie still names the old email until it's refreshed.
  await (await authClient()).auth.refreshSession();
  refresh();
  return { ok: true, email };
}

export async function signOut() {
  const supabase = await authClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ calendar */

export type SaveResult = { ok: true } | { ok: false; error: string };

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

async function checkListing(listingId: string) {
  if (!(await getAdminListing(listingId))) throw new Error("Unknown apartment");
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
    const db = await checkListing(listingId);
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
    const db = await checkListing(listingId);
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
    await checkListing(listingId);
    await loadFeeds(listingId, { force: true });
    updateTag(availabilityTag(listingId));
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("Sync failed:", e);
    return { ok: false, error: t.calendar.failed };
  }
}

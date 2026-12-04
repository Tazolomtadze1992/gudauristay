#!/usr/bin/env node
/**
 * Makes a one-time "set your password" link for an admin-panel user (first time, or a forgotten
 * password). Send the printed link to the owner; it works once and expires after about an hour.
 *
 *   node --env-file=.env.local scripts/admin-link.mjs owner@example.com [https://www.gudauristay.com]
 *
 * The user is marked as the owner, so they can get into the panel even if the email isn't in
 * ADMIN_EMAILS (once the site is running this version; older deploys still check ADMIN_EMAILS only).
 * No email is sent: Supabase's free email service only reaches the project's own team.
 */
import { createClient } from "@supabase/supabase-js";

const [email, base = "https://www.gudauristay.com"] = process.argv.slice(2);
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/admin-link.mjs <email> [site url]");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Supabase settings missing: run with --env-file=.env.local");
  process.exit(1);
}

const admin = createClient(url, key, { auth: { persistSession: false } }).auth.admin;

// Create the user on first use (no password yet; the link lets them choose one).
const { error: createError } = await admin.createUser({ email, email_confirm: true });
if (createError && !/already|registered|exists/i.test(createError.message)) {
  console.error("Could not create the user:", createError.message);
  process.exit(1);
}

const { data, error } = await admin.generateLink({ type: "recovery", email });
if (error) {
  console.error("Could not make the link:", error.message);
  process.exit(1);
}

// Mark them as the owner, so the panel lets them in under any email they later switch to.
const { error: ownerError } = await admin.updateUserById(data.user.id, { app_metadata: { owner: true } });
if (ownerError) {
  console.error("Could not mark the user as the owner:", ownerError.message);
  process.exit(1);
}

const link = new URL("/admin/auth/confirm", base);
link.searchParams.set("token_hash", data.properties.hashed_token);
link.searchParams.set("type", "recovery");
console.log(link.toString());

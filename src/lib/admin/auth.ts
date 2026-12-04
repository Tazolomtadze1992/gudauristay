import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { supabaseConfigured } from "../supabase/env";
import { authClient } from "../supabase/server";

/** Who may use the admin panel: comma-separated emails in ADMIN_EMAILS. */
export const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export const isAdminEmail = (email: string | undefined | null) =>
  !!email && adminEmails.includes(email.trim().toLowerCase());

/**
 * Whether a Supabase user may use the panel: listed in ADMIN_EMAILS, or marked as the owner when he
 * changed his email in /admin/account (app_metadata can only be set with the server's secret key).
 */
export const isOwnerUser = (user: { email?: string | null; app_metadata?: Record<string, unknown> } | null | undefined) =>
  !!user && (isAdminEmail(user.email) || user.app_metadata?.owner === true);

export type Owner = { id: string; email: string };

/** The signed-in owner, or null. */
export async function getOwner(): Promise<Owner | null> {
  // Checking a login compares token expiry with the clock, so it must run per request.
  await connection();
  if (!supabaseConfigured) return null;
  const supabase = await authClient();
  // getUser() checks the token with Supabase, unlike getSession(), which only trusts the cookie.
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  return user && isOwnerUser(user) ? { id: user.id, email: user.email ?? "" } : null;
}

/** For admin pages and actions: the owner, or off to the login page. */
export async function requireOwner(): Promise<Owner> {
  const owner = await getOwner();
  if (!owner) redirect("/admin/login");
  return owner;
}

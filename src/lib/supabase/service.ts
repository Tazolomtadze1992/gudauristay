import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

const secretKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

let client: SupabaseClient | null | undefined;

/**
 * Server-only client with full database access, for the calendar tables (which the public key
 * can't read). Null until Supabase is connected, so the public site keeps working without it.
 */
export function serviceClient(): SupabaseClient | null {
  if (client === undefined) {
    client =
      supabaseUrl && secretKey
        ? createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } })
        : null;
  }
  return client;
}

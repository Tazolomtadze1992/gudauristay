/**
 * Supabase settings. The Vercel ↔ Supabase integration adds these to the project automatically;
 * locally they live in `.env.local`. Newer projects name the keys "publishable" / "secret",
 * older ones "anon" / "service role", so both spellings are accepted.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";

export const supabasePublicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublicKey);

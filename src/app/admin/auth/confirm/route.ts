import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isAdminEmail } from "@/lib/admin/auth";
import { authClient } from "@/lib/supabase/server";

/**
 * The one-time "set your password" link (made by scripts/admin-link.mjs). It signs the owner in
 * and sends him on to choose a password. The token isn't tied to a browser, so the link works
 * wherever it's opened, e.g. from WhatsApp.
 */
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = (request.nextUrl.searchParams.get("type") ?? "recovery") as EmailOtpType;
  const to = request.nextUrl.clone();
  to.search = "";
  to.pathname = "/admin/set-password";

  if (tokenHash) {
    const supabase = await authClient();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error && isAdminEmail(data.user?.email)) return NextResponse.redirect(to);
    if (!error) await supabase.auth.signOut();
  }
  to.searchParams.set("expired", "1");
  return NextResponse.redirect(to);
}

import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabasePublicKey, supabaseUrl } from "./env";

/** Supabase client tied to the visitor's login cookies (only used for the owner's sign-in). */
export async function authClient() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabasePublicKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Called while rendering a page, where cookies are read-only. The proxy refreshes the
          // session on every admin request, so nothing is lost.
        }
      },
    },
  });
}

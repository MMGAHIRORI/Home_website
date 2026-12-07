import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import {
  isSupabaseConfigured,
  supabasePublishableKey,
  supabaseUrl,
} from "./env";

/**
 * Cookie-aware Supabase client for Server Components, Server Actions and
 * Route Handlers. Always use `auth.getUser()` on the server because it
 * validates the access token with Supabase Auth.
 */
export async function createSupabaseAuthServerClient() {
  if (!isSupabaseConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies. The proxy refreshes the
          // session on admin routes, so this can be safely ignored here.
        }
      },
    },
  });
}

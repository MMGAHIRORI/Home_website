import { createClient } from "@supabase/supabase-js";

import {
  isSupabaseConfigured,
  supabasePublishableKey,
  supabaseUrl,
} from "@/lib/supabase/env";

export { isSupabaseConfigured };

/**
 * Public, RLS-bound client for server-side content reads.
 *
 * This intentionally uses the publishable/anon key rather than the service
 * role key: public pages may only read rows that RLS exposes (published
 * content). The service role key is never required for rendering the site.
 */
export function createSupabaseServerClient() {
  if (!isSupabaseConfigured) return null;

  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Privileged client for server-only writes (contact and donation enquiries).
 * Returns null when SUPABASE_SERVICE_ROLE_KEY is not set.
 */
export function createSupabaseServiceClient() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceKey) return null;

  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

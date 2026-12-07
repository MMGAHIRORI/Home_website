"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import {
  supabasePublishableKey,
  supabaseUrl,
} from "./env";

let browserClient: SupabaseClient | null = null;

/**
 * Browser client backed by cookies, so the session created by the server-side
 * login action is shared with client components and RLS-protected queries.
 */
export function createSupabaseBrowserClient(
  url: string = supabaseUrl,
  key: string = supabasePublishableKey,
): SupabaseClient | null {
  if (!url || !key) return null;

  if (!browserClient) {
    browserClient = createBrowserClient(url, key);
  }

  return browserClient;
}

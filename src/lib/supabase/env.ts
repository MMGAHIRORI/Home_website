/**
 * Central Supabase configuration.
 *
 * `NEXT_PUBLIC_*` variables are inlined by Next.js at build time, so each name
 * must be referenced literally. The newer publishable key is preferred; the
 * legacy anon key remains supported for existing deployments.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";

const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
  "";

export const supabaseUrl = url;
export const supabasePublishableKey = key;

export const isSupabaseConfigured = Boolean(url && key);

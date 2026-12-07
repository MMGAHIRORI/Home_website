import { cache } from "react";

import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export interface AdminAuthState {
  configured: boolean;
  user: { id: string; email?: string } | null;
  isAdmin: boolean;
  error?: string;
}

/**
 * Authoritative admin check for Server Components.
 *
 * `getUser()` validates the access token with Supabase Auth (unlike
 * `getSession()`), then the `admin_users` allow-list decides whether the
 * authenticated account may use the dashboard.
 */
export const getAdminAuthState = cache(
  async (): Promise<AdminAuthState> => {
    if (!isSupabaseConfigured) {
      return { configured: false, user: null, isAdmin: false };
    }

    const supabase = await createSupabaseAuthServerClient();
    if (!supabase) {
      return { configured: false, user: null, isAdmin: false };
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { configured: true, user: null, isAdmin: false };
    }

    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    return {
      configured: true,
      user: { id: user.id, email: user.email ?? undefined },
      isAdmin: Boolean(data) && !error,
      error: error?.message,
    };
  },
);

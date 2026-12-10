import { cache } from "react";

import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AdminRole = "owner" | "admin" | "editor";

export interface AdminAuthState {
  configured: boolean;
  user: { id: string; email?: string } | null;
  isAdmin: boolean;
  role: AdminRole | null;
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
      return { configured: false, user: null, isAdmin: false, role: null };
    }

    const supabase = await createSupabaseAuthServerClient();
    if (!supabase) {
      return { configured: false, user: null, isAdmin: false, role: null };
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { configured: true, user: null, isAdmin: false, role: null };
    }

    const membership = await supabase
      .from("admin_users")
      .select("user_id, role")
      .eq("user_id", user.id)
      .maybeSingle();

    // Keep older databases working until the role migration is applied.
    if (membership.error) {
      const legacy = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      return {
        configured: true,
        user: { id: user.id, email: user.email ?? undefined },
        isAdmin: Boolean(legacy.data) && !legacy.error,
        role: legacy.data ? "admin" : null,
        error: legacy.error?.message,
      };
    }

    const role = membership.data?.role;
    const resolvedRole: AdminRole | null =
      role === "owner" || role === "admin" || role === "editor"
        ? role
        : membership.data
          ? "admin"
          : null;

    return {
      configured: true,
      user: { id: user.id, email: user.email ?? undefined },
      isAdmin: Boolean(membership.data),
      role: resolvedRole,
    };
  },
);

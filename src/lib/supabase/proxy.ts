import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  isSupabaseConfigured,
  supabasePublishableKey,
  supabaseUrl,
} from "./env";

/**
 * Refreshes the Supabase session cookie on admin routes. The authoritative
 * authentication/authorisation check still happens in the admin Server
 * Component with `getUser()` and the `admin_users` allow-list.
 */
export async function updateAdminSession(request: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const isLoginRoute = segments[2] === "login";

  // Optimistic redirect: unauthenticated visitors never see the dashboard.
  if (!user && !isLoginRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = `/${segments[0]}/admin/login`;
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

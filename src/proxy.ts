import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { updateAdminSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];

  if (!first) {
    return NextResponse.redirect(new URL(`/hi${search}`, request.url));
  }

  if (first !== "hi" && first !== "en") {
    return NextResponse.redirect(
      new URL(`/hi${pathname === "/" ? "" : pathname}${search}`, request.url),
    );
  }

  // Keep the Supabase auth cookie fresh and gate the dashboard at the edge.
  // The admin Server Component repeats the authoritative check with getUser().
  if (segments[1] === "admin") {
    return updateAdminSession(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};

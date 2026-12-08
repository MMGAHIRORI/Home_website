import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getAdminAuthState } from "@/lib/admin/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const auth = await getAdminAuthState();

  if (!auth.configured && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { ok: false, code: "not_configured" },
      { status: 503 },
    );
  }

  if (auth.configured && (!auth.user || !auth.isAdmin)) {
    return NextResponse.json(
      { ok: false, code: "unauthorized" },
      { status: 401 },
    );
  }

  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, revalidatedAt: Date.now() });
}

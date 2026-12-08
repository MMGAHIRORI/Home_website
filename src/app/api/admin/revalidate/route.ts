import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getAdminAuthState } from "@/lib/admin/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const auth = await getAdminAuthState();

  if (auth.configured && (!auth.user || !auth.isAdmin)) {
    return NextResponse.json(
      { ok: false, code: "unauthorized" },
      { status: 401 },
    );
  }

  revalidatePath("/", "layout");
  revalidatePath("/hi", "layout");
  revalidatePath("/en", "layout");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ ok: true, revalidatedAt: Date.now() });
}

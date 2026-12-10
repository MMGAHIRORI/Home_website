import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { getAdminAuthState } from "@/lib/admin/auth";
import {
  findExistingUpload,
  isAllowedImageMime,
} from "@/lib/admin/uploads";
import { createIpRateLimiter } from "@/lib/rate-limit";
import { isSupabaseConfigured, supabaseUrl } from "@/lib/supabase/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HASH_PATTERN = /^[a-f0-9]{64}$/;
const checkLimiter = createIpRateLimiter(15 * 60 * 1000, 120);

/**
 * Client-side duplicate pre-check. The browser hashes the chosen file with
 * SHA-256 and asks whether those exact bytes are already stored. Uploading is
 * skipped entirely when they are, saving bandwidth and storage.
 */
export async function POST(request: Request) {
  if (!isSupabaseConfigured) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server." },
      { status: 503 },
    );
  }

  const auth = await getAdminAuthState();
  if (!auth.user || !auth.isAdmin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (checkLimiter(`user:${auth.user.id}`)) {
    return NextResponse.json(
      { error: "Too many duplicate checks. Please try again later." },
      { status: 429 },
    );
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRoleKey) {
    return NextResponse.json(
      { error: "Server storage key is not configured (SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 500 },
    );
  }

  let payload: { hash?: unknown; type?: unknown };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const hash = typeof payload.hash === "string" ? payload.hash.toLowerCase() : "";
  if (!HASH_PATTERN.test(hash)) {
    return NextResponse.json({ error: "Invalid file hash." }, { status: 400 });
  }

  if (!isAllowedImageMime(payload.type)) {
    return NextResponse.json({ error: "Unsupported image type." }, { status: 400 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });
  const existing = await findExistingUpload(supabase, hash, payload.type);

  return NextResponse.json({
    ok: true,
    duplicate: Boolean(existing),
    ...(existing ?? {}),
  });
}

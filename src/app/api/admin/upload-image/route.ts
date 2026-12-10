import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { getAdminAuthState } from "@/lib/admin/auth";
import {
  detectImageMime,
  findExistingUpload,
  isAllowedImageMime,
  MAX_UPLOAD_BYTES,
  UPLOAD_BUCKET,
  uploadObjectPath,
} from "@/lib/admin/uploads";
import { createIpRateLimiter } from "@/lib/rate-limit";
import { isSupabaseConfigured, supabaseUrl } from "@/lib/supabase/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uploadLimiter = createIpRateLimiter(60 * 60 * 1000, 40);

export async function POST(request: Request) {
  const auth = await getAdminAuthState();

  if (!isSupabaseConfigured) {
    return NextResponse.json(
      { error: "Supabase is not configured on the server." },
      { status: 503 },
    );
  }
  if (!auth.user || !auth.isAdmin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rateKey = `user:${auth.user.id}`;
  if (uploadLimiter(rateKey)) {
    return NextResponse.json(
      { error: "Too many uploads. Please try again later." },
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

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!isAllowedImageMime(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, WebP and AVIF images are allowed." },
      { status: 400 },
    );
  }
  if (file.size <= 0) {
    return NextResponse.json({ error: "The image file is empty." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image must be smaller than 5 MB." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectImageMime(buffer);

  if (!detected) {
    return NextResponse.json(
      {
        error:
          "The file content does not match a supported JPEG, PNG, WebP or AVIF image.",
      },
      { status: 400 },
    );
  }

  const hash = createHash("sha256").update(buffer).digest("hex");
  const path = uploadObjectPath(hash, detected);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const existing = await findExistingUpload(supabase, hash, detected);
  if (existing) {
    return NextResponse.json({
      ok: true,
      duplicate: true,
      hash,
      ...existing,
    });
  }

  const { error: uploadError } = await supabase.storage
    .from(UPLOAD_BUCKET)
    .upload(path, buffer, {
      contentType: detected,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    // A concurrent upload of identical bytes may win the race, and the storage
    // listing used above is only a best-effort pre-check. The path is derived
    // from the content hash, so if this object already exists it is the same
    // bytes and can be reused safely.
    const message = uploadError.message.toLowerCase();
    if (message.includes("already exists") || message.includes("duplicate")) {
      const { data } = supabase.storage.from(UPLOAD_BUCKET).getPublicUrl(path);
      return NextResponse.json({
        ok: true,
        duplicate: true,
        hash,
        url: data.publicUrl,
        path,
      });
    }

    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data } = supabase.storage.from(UPLOAD_BUCKET).getPublicUrl(path);

  return NextResponse.json({
    ok: true,
    duplicate: false,
    hash,
    url: data.publicUrl,
    path,
  });
}

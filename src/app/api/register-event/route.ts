import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { indiaDay, validDay } from "@/lib/daily";
import { createIpRateLimiter, getClientIp } from "@/lib/rate-limit";
import { createSupabaseServiceClient } from "@/lib/supabase-server";

const limit = createIpRateLimiter(15 * 60_000, 8);
const requestSchema = z.object({
  slug: z.string().trim().min(1).max(200),
  day: z.string().refine(validDay),
  name: z.string().trim().min(2).max(100),
  phone: z.string().max(24).transform(v => v.replace(/[ ()-]/g,"").replace(/^\+91/,""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/)),
  guests: z.number().int().min(1).max(10),
  lang: z.enum(["hi","en"]),
  consent: z.literal(true),
  website: z.literal(""),
});
const fail = (status: number) => NextResponse.json({ok:false}, {status});

export async function POST(request: NextRequest) {
  if (limit(getClientIp(request))) return fail(429);
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400);
  const {slug,day,name,phone,guests,lang} = parsed.data;
  if (day < indiaDay()) return fail(409);
  try {
    const db = createSupabaseServiceClient();
    if (!db) return fail(503);
    const event = await db.from("events").select("id").eq("slug",slug)
      .eq("date_iso",day).eq("status","upcoming").eq("published",true)
      .eq("registration_open",true).maybeSingle();
    if (event.error) return fail(503);
    if (!event.data) return fail(409);
    const {error} = await db.from("event_registrations").insert({
      event_id:event.data.id, event_day:day, name, phone, guests, language:lang,
    });
    // Same response for a repeat request. Never disclose another visitor's attendance.
    if (error && error.code !== "23505") return fail(error.code === "P0001" ? 409 : 503);
    return NextResponse.json({ok:true});
  } catch { return fail(503); }
}

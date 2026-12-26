import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { indiaDay, validDay } from "@/lib/daily";
import { interests } from "@/lib/seva";
import { createIpRateLimiter, getClientIp } from "@/lib/rate-limit";
import { createSupabaseServiceClient } from "@/lib/supabase-server";

const phone = z.string().max(24).transform(s => s.replace(/[ ()-]/g,"").replace(/^\+91/,""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/));
const lookup = z.object({reference:z.string().trim().uuid(),phone});
const requestSchema = z.object({
  token:z.string().uuid(),
  name:z.string().trim().min(2).max(100),
  phone,
  lang:z.enum(["hi","en"]),
  category:z.enum(["puja","rudrabhishek","bhandara","volunteer"]),
  interest:z.string().max(60),
  day:z.string().refine(validDay),
  period:z.enum(["flexible","morning","afternoon","evening"]),
  sankalpName:z.string().trim().max(150).default(""),
  gotra:z.string().trim().max(80).default(""),
  sankalp:z.string().trim().max(400).default(""),
  details:z.string().trim().max(600).default(""),
  consent:z.literal(true),
  website:z.literal(""),
}).refine(data => Object.hasOwn(interests[data.category], data.interest));

const sendLimit = createIpRateLimiter(900000, 8);
const checkLimit = createIpRateLimiter(900000, 20);
const reply = (body:object, status=200) => NextResponse.json(body, {
  status, headers:{"Cache-Control":"private, no-store"},
});
const fail = (status:number) => reply({ok:false},status);

export async function POST(req: NextRequest) {
  const checking = req.nextUrl.searchParams.get("status") === "1";
  if ((checking ? checkLimit : sendLimit)(getClientIp(req))) return fail(429);
  const body = await req.json().catch(()=>null);
  try {
    const db = createSupabaseServiceClient();
    if (!db) return fail(503);
    if (checking) {
      const result = lookup.safeParse(body);
      if (!result.success) return fail(400);
      const {data,error} = await db.from("seva_requests")
        .select("category,status,scheduled_at,visitor_note")
        .eq("id",result.data.reference).eq("phone",result.data.phone).maybeSingle();
      if (error) return fail(503);
      if (!data) return fail(404);
      return reply({ok:true,category:data.category,status:data.status,
        scheduledAt:data.scheduled_at, note:data.visitor_note});
    }
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) return fail(400);
    const d = parsed.data;
    if (d.day < indiaDay()) return fail(422);
    const ritual = d.category === "puja" || d.category === "rudrabhishek";
    const row = {
      submission_id:d.token, category:d.category, interest:d.interest, name:d.name,
      phone:d.phone, language:d.lang, preferred_day:d.day, preferred_period:d.period,
      sankalp_name:ritual && d.sankalpName || null, gotra:ritual && d.gotra || null,
      sankalp:ritual && d.sankalp || null, details:d.details,
    };
    const {data,error} = await db.from("seva_requests").insert(row).select("id").single();
    if (error?.code === "23505") {
      // Retry after a dropped response. Never return a reference for different inputs.
      const previous = await db.from("seva_requests").select("*")
        .eq("submission_id",d.token).eq("phone",d.phone).maybeSingle();
      if (previous.error) return fail(503);
      const saved = previous.data;
      if (!saved || !Object.entries(row).every(([key,value]) => saved[key] === value)) return fail(409);
      return reply({ok:true,reference:saved.id});
    }
    if (error || !data?.id) return fail(503);
    return reply({ok:true,reference:data.id},201);
  } catch { return fail(503); }
}

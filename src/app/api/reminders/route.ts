import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/lib/supabase-server";
import { createIpRateLimiter, getClientIp } from "@/lib/rate-limit";

const limit = createIpRateLimiter(900000,20);
const schema = z.object({
  lang:z.enum(["hi","en"]),
  subscription:z.object({
    endpoint:z.string().max(1800).url().refine(value=>{
      try {
        const u=new URL(value);
        return u.protocol==="https:" && !u.username && !u.password && !u.port && !u.hash &&
          ["fcm.googleapis.com","updates.push.services.mozilla.com","web.push.apple.com","wns2-blu.notify.windows.com"].includes(u.hostname);
      } catch { return false; }
    }),
    keys:z.object({auth:z.string().regex(/^[A-Za-z0-9_-]{22}$/),p256dh:z.string().regex(/^B[A-Za-z0-9_-]{86}$/)})
  })
});

async function update(req:NextRequest) {
  const reply=(status:number)=>NextResponse.json({ok:status===200},{status,headers:{"Cache-Control":"no-store"}});
  if(req.headers.get("origin")!==req.nextUrl.origin || !req.headers.get("content-type")?.startsWith("application/json"))return reply(403);
  if(limit(getClientIp(req)))return reply(429);
  if(Number(req.headers.get("content-length"))>4096)return reply(413);
  const result=schema.safeParse(await req.json().catch(()=>null));
  if(!result.success)return reply(400);
  const {lang,subscription:{endpoint,keys}}=result.data;
  const db=createSupabaseServiceClient();
  if(!db || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY)return reply(503);
  const table=db.from("event_reminders");
  const {error}=req.method==="DELETE"
    ? await table.delete().eq("endpoint",endpoint).eq("auth",keys.auth)
    : await table.upsert({endpoint,...keys,lang},{onConflict:"endpoint",ignoreDuplicates:true});
  return reply(error?503:200);
}
export {update as POST, update as DELETE};

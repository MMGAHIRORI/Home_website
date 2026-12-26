import {createClient} from "npm:@supabase/supabase-js@2.120.0";
import push from "npm:web-push@3.6.7";

Deno.serve(async request=>{
  const secret=Deno.env.get("REMINDER_JOB_SECRET");
  if(request.method!=="POST" || !secret || request.headers.get("x-job-secret")!==secret)
    return new Response(null,{status:403});

  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    {auth:{persistSession:false,autoRefreshToken:false}});
  const tomorrow=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata"}).format(Date.now()+86400000);
  const events=await db.from("events").select("title_hi,title_en")
    .eq("published",true).eq("status","upcoming").eq("date_iso",tomorrow).order("sort_order").order("id").limit(5);
  if(events.error)return new Response(null,{status:503});
  if(!events.data.length)return Response.json({sent:0});
  const list=events.data;
  push.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!,Deno.env.get("VAPID_PUBLIC_KEY")!,Deno.env.get("VAPID_PRIVATE_KEY")!);
  const {data,error}=await db.rpc("claim_event_reminders",{target:tomorrow});
  if(error)return new Response(null,{status:503});
  let sent=0,expired=0,failed=0;
  for(let i=0;i<data.length;i+=8) {
    await Promise.all(data.slice(i,i+8).map(async (row:{id:string;lang:"hi"|"en";endpoint:string;auth:string;p256dh:string})=>{
      const {id,lang,endpoint,auth,p256dh}=row;
      const body=list.map(e=>lang==="hi"?e.title_hi:e.title_en).join(" · ").slice(0,200);
      try {
        await push.sendNotification({endpoint,keys:{auth,p256dh}},JSON.stringify({body,lang,day:tomorrow}),
          {TTL:10800,timeout:8000,topic:"events-"+tomorrow});
        const done=await db.from("event_reminders").update({last_day:tomorrow,claimed_until:null}).eq("id",id);
        if(done.error)failed++;else sent++;
      } catch(e) {
        const code=(e as {statusCode?:number}).statusCode;
        if(code===404||code===410) {
          const removed=await db.from("event_reminders").delete().eq("id",id);
          if(removed.error)failed++;else expired++;
        } else failed++;
      }
    }));
  }
  return Response.json({sent,expired,failed},{status:failed?503:200});
});

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Payment } from "./reports";

export type Person = {id:string; name:string; phone:string; volunteer:boolean; interest:string; active:boolean; updated_at:string};
export type Shift = {id:string; volunteer_id:string; duty:string; location:string; starts_at:string; ends_at:string; status:string; updated_at:string};
type Request = Pick<Person,"id"|"name"|"phone"|"interest"> & {preferred_day:string};
type Log = {occurred_at:string; actor:string; entity:string; action:string; record_id:string; previous_status:string; next_status:string};

export async function allRows<T extends {id:string}>(db:SupabaseClient,table:string,columns:string,requests=false) {
  const rows:T[]=[];
  let expected:number|undefined;
  do {
    let query=db.from(table).select(columns,{count:"exact"}).order("id");
    if(requests) query=query.eq("category","volunteer").in("status",["pending","scheduled"]);
    const {data,error,count}=await query.range(rows.length,rows.length+499);
    if(error) throw Error(error.message);
    if(count===null || (expected!==undefined && expected!==count) || (!data.length && count>rows.length))
      throw Error("Records changed or incomplete. Refresh and try again.");
    expected=count;
    rows.push(...(data as unknown as T[]));
  } while(rows.length<expected);
  if(new Set(rows.map(r=>r.id)).size!==expected || rows.length!==expected) throw Error("Records changed. Refresh and try again.");
  return rows;
}

export async function readDesk(db:SupabaseClient) {
  const {data:allowed,error}=await db.rpc("can_manage_all");
  if(error || allowed!==true) throw Error("An active owner or admin account is required.");
  const [payments,people,shifts,requests,log]=await Promise.all([
    allRows<Payment & {id:string}>(db,"donation_inquiries","id,utr,amount,payment_method,status,verified_at,receipt_number"),
    allRows<Person>(db,"devotees","id,name,phone,volunteer,interest,active,updated_at"),
    allRows<Shift>(db,"volunteer_duties","id,volunteer_id,duty,location,starts_at,ends_at,status,updated_at"),
    allRows<Request>(db,"seva_requests","id,name,phone,interest,preferred_day",true),
    db.from("admin_activity").select("occurred_at,actor,entity,action,record_id,previous_status,next_status").order("id",{ascending:false}).limit(100)
  ]);
  if(log.error) throw Error(log.error.message);
  return {payments,people:people.sort((a,b)=>a.name.localeCompare(b.name)),shifts:shifts.sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at)),requests,logs:log.data as Log[]};
}
export type Desk = Awaited<ReturnType<typeof readDesk>>;

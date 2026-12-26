"use client";

import { useState, useEffect, useMemo, type ReactNode } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { indiaDay, zone } from "@/lib/daily";
import { report,compareStatement,exportReport,monthHeaders,matchHeaders } from "@/lib/admin/reports";
import { readDesk, type Desk, type Person, type Shift } from "@/lib/admin/operations";
import "./operations.css";

type Props = {db:SupabaseClient; navigate:(key:string)=>void};
const tabs = ["Donations","Directory","Duties","Activity"];
const time = (value:string)=>new Date(value).toLocaleString("en-IN",{timeZone:zone,dateStyle:"medium",timeStyle:"short"});
const money = (n:number)=>"₹"+n.toLocaleString("en-IN");
const reason = (e:unknown)=>e instanceof Error ? e.message : "Unable to complete this action.";

function Grid({headers,rows}:{headers:string[];rows:ReactNode[][]}) {
  return <div className="overflow-x-auto"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table>
    {!rows.length && <p>No matching records.</p>}</div>;
}

function Finance({data,navigate}:{data:Desk;navigate:Props["navigate"]}) {
  const [month,setMonth]=useState(indiaDay().slice(0,7));
  const [yearly,setYearly]=useState(false);
  const period=yearly ? month.slice(0,4) : month;
  const [raw,setRaw]=useState("");
  const [error,setError]=useState("");
  const [matches,setMatches]=useState<(string|number)[][]>([]);
  const result=useMemo(()=>{
    try { return report(data.payments,period); } catch(e){return reason(e);}
  },[data,period]);
  const reset=()=>{setMatches([]);setError("");};
  if(typeof result==="string") return <p role="alert">{result}</p>;
  return <>
    <div className="opRow">
      <label>Verification month<input type="month" value={month} onChange={e=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)){setMonth(e.target.value);reset();}}}/></label>
      <label>Report<select value={yearly?"year":"month"} onChange={e=>{setYearly(e.target.value==="year");reset();}}>
        <option value="month">Monthly</option><option value="year">Calendar year</option></select></label>
      <button className="primary" disabled={!result.rows.length&&!matches.length} onClick={()=>exportReport(period,result,matches).catch(e=>setError(reason(e)))}>Export Excel</button>
      <button onClick={()=>navigate("donation_inquiries")}>Review claims ({result.pending} open across all dates)</button>
    </div>
    <h3>{money(result.total)} verified · {result.rows.length} receipts · {period}</h3>
    <p>Based on verification time in India. Pending claims are excluded.</p>
    <Grid headers={monthHeaders} rows={result.monthly}/>
    <details><summary>Verified receipts</summary>
      <Grid headers={["Date","Receipt","UTR","Method","Amount"]} rows={result.rows.map(r=>[r.day,r.receipt,r.utr,r.method,money(r.amount)])}/>
    </details>
    <h3>Compare bank transfers</h3>
    <label>Paste only the UTR and INR amount, one transfer per line. Separate columns with a tab or comma.
      <textarea rows={4} value={raw} placeholder="UTR,Amount" onChange={e=>{setRaw(e.target.value);reset();}}/></label>
    <p>Comparison runs in this browser. Check the bank statement before approving a claim. Excel includes the comparison when shown.</p>
    <div className="opRow"><button className="primary" disabled={!raw.trim()} onClick={()=>{
      reset();try {setMatches(compareStatement(raw,data.payments,result.rows));}catch(e){setError(reason(e));}
    }}>Compare</button><button onClick={()=>{reset();setRaw("");}}>Clear</button></div>
    {error && <p role="alert">{error}</p>}
    {matches.length>0 && <><h3>{matches.filter(r=>r[3]!=="Matched"||Number(r[4])>1).length} to review</h3><Grid headers={matchHeaders} rows={matches}/></>}
  </>;
}

export default function OperationsDesk({db,navigate}:Props) {
  const [tab,setTab]=useState(tabs[0]);
  const [version,reload]=useState(0);
  const [data,setData]=useState<Desk>();
  const [message,notify]=useState("");
  const [error,fail]=useState("");
  const [busy,setBusy]=useState(false);
  const [person,edit]=useState<Partial<Person>>({});
  const [search,find]=useState("");
  const [filter,filterBy]=useState("assigned");
  const refresh=()=>{setData(undefined);fail("");reload(n=>n+1);};
  useEffect(()=>{
    let live=true;
    readDesk(db).then(d=>{if(live)setData(d);},e=>{if(live)fail(reason(e)+" Check the Phase 6 database migration and your admin role.");});
    return ()=>{live=false;};
  },[db,version]);

  async function save(table:"devotees"|"volunteer_duties",values:Record<string,unknown>,prior?:Partial<Person>|Shift) {
    if(busy)return;
    setBusy(true);fail("");notify("");
    try {
      const query=prior?.id ? db.from(table).update(values).eq("id",prior.id).eq("updated_at",prior.updated_at)
        : db.from(table).insert(values);
      const {error,data:changed}=await query.select("id").maybeSingle();
      if(error)throw Error(error.code==="23P01"?"This volunteer already has a duty at that time.":
        error.code==="23505"?"This name and phone are already registered.":error.message);
      if(!changed)throw Error("The record changed. Refresh before editing.");
      notify("Saved successfully.");edit({});refresh();
    }catch(e){fail(reason(e));}finally{setBusy(false);}
  }
  const volunteers=data?.people.filter(p=>p.active&&p.volunteer)??[];
  const names=new Map(data?.people.map(p=>[p.id,p.name+" · "+p.phone]));
  return <section className="ashramOps">
    <div className="opRow"><h2 className="mr-auto">Ashram operations</h2>
      <button disabled={busy} onClick={()=>{edit({});notify("");refresh();}}>Refresh</button></div>
    <div className="opRow">{tabs.map(t=><button key={t} disabled={busy} aria-pressed={tab===t} onClick={()=>{setTab(t);notify("");if(data)fail("");edit({});}}>{t}</button>)}</div>
    {message&&<p role="status">{message}</p>}
    {error&&<p role="alert">{error}</p>}
    {!data&&!error&&<p role="status">Loading records…</p>}
    {data&&<>
      {tab==="Donations"&&<Finance data={data} navigate={navigate}/>}
      {tab==="Directory"&&<>
        <h3>{data.people.filter(p=>p.active).length} active devotees · {volunteers.length} volunteers</h3>
        <div className="opRow">
          <label>Start from an open volunteer request<select value="" onChange={e=>{
            const r=data.requests.find(x=>x.id===e.target.value);
            if(r)edit({name:r.name,phone:r.phone,interest:r.interest,volunteer:true});
          }}><option value="">Choose request ({data.requests.length})</option>{data.requests.map(r=><option value={r.id} key={r.id}>{r.name} · {r.phone} · {r.preferred_day}</option>)}</select></label>
          <button onClick={()=>navigate("seva_requests")}>Manage requests</button>
        </div>
        <form key={person.id??[(person.name??""),person.phone,person.interest].join("-")} onSubmit={e=>{
          e.preventDefault();const f=new FormData(e.currentTarget);
          void save("devotees",{name:String(f.get("name")).trim(),phone:f.get("phone"),interest:String(f.get("interest")).trim(),active:f.has("active"),volunteer:f.has("volunteer")},person);
        }}>
          <h3>{person.id?"Edit devotee":"Add devotee"}</h3>
          <div className="opRow">
            <label>Name<input required name="name" minLength={2} maxLength={100} defaultValue={person.name}/></label>
            <label>Mobile (10 digits)<input required type="tel" pattern="[6-9][0-9]{9}" name="phone" defaultValue={person.phone}/></label>
            <label>Seva interest<input name="interest" maxLength={160} defaultValue={person.interest}/></label>
          </div>
          <div className="opRow">
            <label><input type="checkbox" name="active" defaultChecked={person.active??true}/> Active</label>
            <label><input type="checkbox" name="volunteer" defaultChecked={person.volunteer}/> Volunteer</label>
            <label><input type="checkbox" required/> Consent confirmed for these details and role</label>
            <button className="primary" disabled={busy}>Save devotee</button>
            {person.id&&person.active&&<button type="button" disabled={busy} onClick={()=>{if(window.confirm("Deactivate this devotee and remove them from future duty selection?"))void save("devotees",{active:false},person);}}>Deactivate</button>}
            {person.name&&<button type="button" onClick={()=>edit({})}>Cancel</button>}
          </div>
        </form>
        <label>Search by name, mobile or interest<input type="search" value={search} onChange={e=>find(e.target.value)}/></label>
        <Grid headers={["Name","Mobile","Interest","Role","Status","Details"]} rows={data.people.filter(p=>[p.name,p.phone,p.interest].join(" ").toLowerCase().includes(search.trim().toLowerCase())).map(p=>[p.name,p.phone,p.interest,p.volunteer?"Volunteer":"Devotee",p.active?"Active":"Inactive",<button key={p.id} onClick={()=>{edit(p);document.querySelector(".ashramOps form")?.scrollIntoView({block:"center"});}}>Edit</button>])}/>
      </>}
      {tab==="Duties"&&<>
        <h3>Assign a duty · Indian time</h3>
        {!volunteers.length?<button onClick={()=>setTab("Directory")}>Register an active volunteer first</button>:
        <form className="opRow" onSubmit={e=>{
          e.preventDefault();const f=new FormData(e.currentTarget);
          const starts_at=f.get("start")+"+05:30",ends_at=f.get("end")+"+05:30";
          if(!(Date.parse(ends_at)>Date.parse(starts_at)))return fail("Choose an end after the start.");
          void save("volunteer_duties",{volunteer_id:f.get("volunteer"),duty:f.get("duty"),location:f.get("location"),starts_at,ends_at});
        }}>
          <label>Volunteer<select name="volunteer" required><option value="">Select volunteer</option>
            {volunteers.map(p=><option key={p.id} value={p.id}>{names.get(p.id)}</option>)}</select></label>
          <label>Duty<input name="duty" required minLength={2} maxLength={120}/></label>
          <label>Location<input name="location" required minLength={2} maxLength={160}/></label>
          <label>Start<input type="datetime-local" required name="start"/></label>
          <label>End<input type="datetime-local" required name="end"/></label>
          <button disabled={busy} className="primary">Assign</button>
        </form>}
        <label>Show duties<select value={filter} onChange={e=>filterBy(e.target.value)}>
          {["assigned","completed","cancelled","all"].map(s=><option key={s}>{s}</option>)}</select></label>
        <Grid headers={["Volunteer","Duty","Location","Start (IST)","End (IST)","Status","Actions"]} rows={data.shifts.filter(s=>filter==="all"||s.status===filter).map(s=>[
          names.get(s.volunteer_id),s.duty,s.location,time(s.starts_at),time(s.ends_at),s.status,s.status==="assigned"&&
          <div className="opRow" key={s.id}>{["completed","cancelled"].map(status=><button key={status} disabled={busy} onClick={()=>{
            if(window.confirm("Mark "+s.duty+" as "+status+"? This closes the duty."))void save("volunteer_duties",{status},s);
          }}>{status==="completed"?"Complete":"Cancel"}</button>)}</div>
        ])}/>
      </>}
      {tab==="Activity"&&<>
        <h3>Latest 100 administrative changes</h3>
        <Grid headers={["When (IST)","Admin ID","Action","Table","Record ID","Before","After"]} rows={data.logs.map(l=>[time(l.occurred_at),l.actor,l.action,l.entity,l.record_id,l.previous_status,l.next_status])}/>
      </>}
    </>}
  </section>;
}

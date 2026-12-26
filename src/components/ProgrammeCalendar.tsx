"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dayLabel } from "@/lib/daily";
import { localizedPath } from "@/lib/site";
import type { Lang } from "@/lib/types";

type Listing = {day:string; title:string; slug:string; open:boolean; upcoming:boolean};

export function monthCells(month:string) {
  const first = new Date(month + "-01T00:00:00Z");
  const last = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  return Array.from({length:first.getUTCDay()+last},(_,i) => {
    const n = i-first.getUTCDay()+1;
    return n > 0 ? month + "-" + String(n).padStart(2,"0") : "";
  });
}

export function ProgrammeCalendar({lang,today,entries}: {lang: Lang; today:string; entries: Listing[]}) {
  const hi = lang === "hi";
  const initial = today.slice(0,7);
  const [month,setMonth] = useState(initial);
  const [selected,setSelected] = useState("");
  const items = entries.filter(e=>selected ? e.day === selected : e.day.startsWith(month))
    .sort((a,b)=>a.day.localeCompare(b.day));
  const first = new Date(month + "-01T00:00:00Z");
  const title = first.toLocaleDateString(hi ? "hi-IN":"en-IN",{month:"long",year:"numeric",timeZone:"UTC"});
  const next = entries.filter(e=>e.upcoming && e.day >= today).map(e=>e.day).sort()[0];
  function choose(value: string, day = "") { setMonth(value); setSelected(day); }
  function move(delta: number) {
    first.setUTCMonth(first.getUTCMonth()+delta);
    choose(first.toISOString().slice(0,7));
  }
  return <section className="programme-calendar" aria-label={hi ? "कार्यक्रम कैलेंडर" : "Festival calendar"}>
    <div>
      <div className="month-bar">
        <button onClick={()=>move(-1)} aria-label={hi?"पिछला महीना":"Previous month"}><ChevronLeft /></button>
        <h2 aria-live="polite">{title}</h2>
        <button onClick={()=>move(1)} aria-label={hi?"अगला महीना":"Next month"}><ChevronRight /></button>
      </div>
      <div className="month-grid">
        {(hi ? "रवि सोम मंगल बुध गुरु शुक्र शनि" : "Sun Mon Tue Wed Thu Fri Sat").split(" ").map(d=><span key={d}>{d}</span>)}
        {monthCells(month).map((day,i)=>{
          if (!day) return <span key={i} />;
          const count = entries.filter(e=>e.day === day).length;
          return <button key={day} disabled={!count} aria-current={day === today ? "date":undefined}
            aria-pressed={day === selected} aria-label={dayLabel(day,lang) + (count ? " · " + count + (hi?" कार्यक्रम":" events"):"")}
            onClick={()=>setSelected(day === selected ? "" : day)}>{Number(day.slice(-2))}</button>;
        })}
      </div>
      <div className="calendar-actions">
        <button onClick={()=>choose(initial)}>{hi?"इस महीने":"This month"}</button>
        {next && <button onClick={()=>choose(next.slice(0,7),next)}>{hi?"अगला कार्यक्रम":"Next programme"}</button>}
      </div>
    </div>
    <div className="month-list" aria-live="polite">
      <h3>{selected ? dayLabel(selected,lang) : hi?"इस माह के कार्यक्रम":"Programmes this month"}</h3>
      {selected && <button onClick={()=>setSelected("")}>{hi?"पूरा महीना":"Show whole month"}</button>}
      {!items.length && <p>{hi?"इस महीने की कोई पुष्ट तिथि उपलब्ध नहीं है।":"No confirmed dates for this month."}</p>}
      {items.map(e=><Link key={e.slug} href={localizedPath(lang,"/events/"+e.slug)}>
        <time dateTime={e.day}>{dayLabel(e.day,lang)}</time>
        <strong>{e.title}</strong>
        {e.open && <span>{hi?"पंजीकरण खुला है":"Registration open"}</span>}
      </Link>)}
    </div>
  </section>;
}

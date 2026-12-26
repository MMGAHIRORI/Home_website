"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Radio } from "lucide-react";
import type { Lang } from "@/lib/types";
import { countdown, formatLiveSchedule, getLiveEmbedUrl, isDirectVideoUrl, parseYouTubeId, youTubeThumbnailUrl, type LiveKathaEntry } from "@/lib/live-stream";
import { LivePlayer } from "./LivePlayer";

export function BroadcastRefresh() {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const refresh = () => {
      if (document.visibilityState !== "visible" || Date.now()-last < 55000) return;
      last = Date.now();
      router.refresh();
    };
    const timer = window.setInterval(refresh,60000);
    document.addEventListener("visibilitychange",refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange",refresh);
    };
  }, [router]);
  return null;
}

export function Countdown({target,lang}: {target:string; lang:Lang}) {
  const [now,setNow] = useState<number | null>(null);
  useEffect(()=>{
    setNow(Date.now());
    const timer = window.setInterval(()=>{
      setNow(Date.now());
      if (Date.now() >= Date.parse(target)) window.clearInterval(timer);
    },1000);
    return ()=>window.clearInterval(timer);
  },[target]);
  const hi = lang === "hi";
  const left = now === null ? null : countdown(target,now);
  return <div className="broadcast-clock">
    <Radio size={17} aria-hidden />
    <span>{formatLiveSchedule(target,lang)} IST</span>
    {now !== null && <strong role="timer">{left ?
      (left.days ? left.days + (hi ? " दिन " : left.days === 1 ? " day " : " days ") : "") + left.clock :
      hi ? "प्रसारण की प्रतीक्षा है" : "Waiting for the broadcast"}</strong>}
  </div>;
}

export function RecordingArchive({entries,lang}: {entries:LiveKathaEntry[];lang:Lang}) {
  const hi = lang === "hi";
  const [search,setSearch] = useState("");
  const [limit,setLimit] = useState(6);
  const results = entries.filter(e=>[e.title.hi,e.title.en,e.speaker.hi,e.speaker.en,
    formatLiveSchedule(e.scheduledAt,lang),e.scheduledAt].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  return <section id="recordings" className="recordings">
    <div className="archive-bar">
      <h3>{hi ? "पिछले प्रसारण" : "Broadcast archive"}</h3>
      <label>{hi ? "कथा, वक्ता या तिथि खोजें" : "Search by title, speaker or date"}
        <input type="search" value={search} onChange={event=>{setSearch(event.target.value);setLimit(6);}} />
      </label>
    </div>
    {!results.length && <p role="status">{hi ? "कोई रिकॉर्डिंग नहीं मिली।" : "No recordings match your search."}</p>}
    <div className="recording-grid">{results.slice(0,limit).map(entry=>{
      const href = entry.recordingUrl || entry.streamUrl;
      const id = parseYouTubeId(href);
      const direct = isDirectVideoUrl(href);
      const facebook = /^(?:www\.|m\.|web\.)?(facebook\.com|fb\.watch)$/.test(new URL(href).hostname);
      const embed = id || facebook ? getLiveEmbedUrl({platform:id?"youtube":"facebook",streamUrl:href,streamId:id || ""}) : null;
      const date = formatLiveSchedule(entry.scheduledAt,lang);
      return <article key={entry.id}>
        {(embed || direct) && <div className="relative aspect-video overflow-hidden rounded-xl">
          <LivePlayer key={href} lang={lang} title={entry.title[lang]} isLive={false}
            embedUrl={embed} directUrl={direct ? href : undefined}
            poster={entry.thumbnailUrl || youTubeThumbnailUrl(href)} />
        </div>}
        <h4>{entry.title[lang]}</h4>
        {entry.speaker[lang] && <p>{entry.speaker[lang]}</p>}
        {date && <p>{date} IST</p>}
        <a href={href} target="_blank" rel="noopener noreferrer">
          {hi ? "रिकॉर्डिंग खोलें" : "Open recording"} <ExternalLink size={15} aria-hidden />
        </a>
      </article>;
    })}</div>
    {results.length > limit && <button onClick={()=>setLimit(n=>n+6)}>{hi ? "और देखें" : "Show more"}</button>}
  </section>;
}

"use client";

import { useEffect, useState } from "react";
import { useLite } from "./VisitorMedia";
import type { Lang } from "@/lib/types";

type Snapshot={lang:Lang;lines:string[]};
type InstallEvent=Event & {prompt:()=>Promise<void>};
const key=process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
function remember(type:string,{lang,lines}:Snapshot) {
  try {localStorage.setItem("mmg:"+type+":"+lang,JSON.stringify({lines,saved:Date.now()}));}catch{}
}
export function OfflineEvents({lang,lines}:Snapshot) {
  useEffect(()=>remember("events",{lang,lines}),[lang,lines]);
  return null;
}

export function AppOptions({lang,lines}:Snapshot) {
  const hi=lang==="hi";
  const lite=useLite();
  const [install,setInstall]=useState<InstallEvent>();
  const [installed,setInstalled]=useState(false);
  const [registration,setRegistration]=useState<ServiceWorkerRegistration>();
  const [subscribed,setSubscribed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [offline,setOffline]=useState(false);
  useEffect(()=>remember("visit",{lang,lines}),[lang,lines]);
  useEffect(()=>{
    const prompt=(e:Event)=>{e.preventDefault();setInstall(e as InstallEvent);};
    const done=()=>{setInstalled(true);setInstall(undefined);};
    const connection=()=>setOffline(!navigator.onLine);
    connection();
    if(window.matchMedia("(display-mode: standalone)").matches) done();
    window.addEventListener("beforeinstallprompt",prompt);
    window.addEventListener("appinstalled",done);
    window.addEventListener("online",connection);
    window.addEventListener("offline",connection);
    if("serviceWorker" in navigator && process.env.NODE_ENV==="production") {
      navigator.serviceWorker.register("/sw.js",{updateViaCache:"none"})
        .then(()=>navigator.serviceWorker.ready).then(async reg=>{
          if(key && "PushManager" in window && "Notification" in window) {
            setSubscribed(Boolean(await reg.pushManager.getSubscription()));
            setRegistration(reg);
          }
        }).catch(()=>setMessage(hi?"ऑफलाइन सुविधा उपलब्ध नहीं है।":"Offline support is unavailable."));
    }
    return ()=>{
      window.removeEventListener("beforeinstallprompt",prompt);
      window.removeEventListener("appinstalled",done);
      window.removeEventListener("online",connection);
      window.removeEventListener("offline",connection);
    };
  },[hi]);

  async function toggle() {
    if(!registration||!key||busy)return;
    setBusy(true); setMessage("");
    let created:PushSubscription|undefined;
    try {
      if(!subscribed && await Notification.requestPermission()!=="granted") {
        setMessage(hi?"सूचनाओं के लिए ब्राउज़र की अनुमति चाहिए।":"Enable notifications in your browser settings first.");
        return;
      }
      let sub=await registration.pushManager.getSubscription();
      if(!subscribed && !sub) {
        const bytes=Uint8Array.from(atob(key.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
        sub=created=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
      }
      if(sub) {
        const response=await fetch("/api/reminders",{method:subscribed?"DELETE":"POST",
          headers:{"Content-Type":"application/json"},body:JSON.stringify({lang,subscription:sub.toJSON()})});
        if(!response.ok)throw Error();
        if(subscribed)await sub.unsubscribe();
      }
      setSubscribed(!subscribed);
      setMessage(subscribed?(hi?"सूचनाएँ बंद हैं।":"Reminders off."):(hi?"सूचनाएँ चालू हैं।":"Reminders on."));
    } catch {
      if(created)await created.unsubscribe().catch(()=>false);
      setMessage(hi?"बदलाव नहीं हुआ। दोबारा प्रयास करें।":"Could not change reminders. Please retry.");
    } finally {setBusy(false);}
  }
  const button="rounded-full border border-cream/50 px-4 py-3 text-sm hover:bg-cream hover:text-maroon";
  return <section className="mb-9 scroll-mt-32 border-b border-cream/20 pb-7" id="app-options" tabIndex={-1}>
    <h2 className="mb-3 font-heading text-xl">{hi?"आपके फ़ोन पर आश्रम":"Ashram on your phone"}</h2>
    <div className="flex flex-wrap gap-3">
      {!installed&&<button className={button} onClick={async()=>{
        if(install) {
          try {await install.prompt();}catch{}finally{setInstall(undefined);}
        } else setMessage(hi?"ब्राउज़र मेन्यू या शेयर में ‘होम स्क्रीन पर जोड़ें’ चुनें।":"In your browser menu or Share menu, choose Add to Home Screen if available.");
      }}>{hi?"ऐप इंस्टॉल करें":"Install app"}</button>}
      <button className={button} aria-pressed={lite} onClick={()=>{
        try {
          localStorage.setItem("mmg:data",lite?"normal":"lite");
          window.dispatchEvent(new Event("mmg-data"));
        } catch {setMessage(hi?"सेटिंग सहेजी नहीं गई।":"Could not save preference.");}
      }}>{hi?"कम डेटा":"Low data"} · {lite?(hi?"चालू":"On"):(hi?"बंद":"Off")}</button>
      {registration&&<button disabled={busy||offline} className={button} onClick={toggle} aria-pressed={subscribed}>
        {subscribed?(hi?"सूचनाएँ बंद करें":"Turn off reminders"):(hi?"कार्यक्रम की सूचना पाएँ":"Get event reminders")}
      </button>}
      <a className={button} href={"/"+lang+"/events"}>{hi?"कार्यक्रम देखें":"View events"}</a>
    </div>
    <p className="mt-3 text-sm">{hi?"कम डेटा में छोटी तस्वीरें दिखेंगी। नक्शे और वीडियो टैप करने पर खुलेंगे।":"Low data uses smaller gallery photos and waits for a tap to load maps and videos."}</p>
    {registration&&<p className="mt-2 text-sm">{hi?"पर्व और कार्यक्रम से एक दिन पहले इस डिवाइस पर सूचना पाएँ।":"Receive a reminder on this device one day before published festivals and events."}</p>}
    <p role="status" className="mt-2 text-sm text-gold-light">{offline?(hi?"आप ऑफलाइन हैं।":"You’re offline."):message}</p>
  </section>;
}

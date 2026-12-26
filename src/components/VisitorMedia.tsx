"use client";

import {useState, useSyncExternalStore, type ComponentProps} from "react";

function subscribe(listener:()=>void) {
  window.addEventListener("storage",listener);
  window.addEventListener("mmg-data",listener);
  return ()=>{
    window.removeEventListener("storage",listener);
    window.removeEventListener("mmg-data",listener);
  };
}
function read() {
  try {
    const mode=localStorage.getItem("mmg:data");
    if(mode!==null) return mode==="lite";
  } catch {}
  return Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData);
}
export function useLite(defer=false) {
  return useSyncExternalStore(subscribe,read,()=>defer);
}
export function VisitorFrame({lang,...props}:ComponentProps<"iframe">) {
  const lite=useLite(true);
  const [open,setOpen]=useState(false);
  if(lite&&!open) return <button type="button" className="min-h-16 w-full bg-cream p-4 text-maroon underline" onClick={()=>setOpen(true)}>
    {lang==="hi"?"खोलें":"Load"} · {props.title}
  </button>;
  return <iframe {...props} title={props.title}/>;
}

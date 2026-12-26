"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { localizedPath } from "@/lib/site";
import type { Lang } from "@/lib/types";

export function EventRegistration({lang,slug,day}: {lang: Lang; slug: string; day: string}) {
  const hi = lang === "hi";
  const [state, setState] = useState(0);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 1) return;
    const data = new FormData(event.currentTarget);
    setState(1);
    try {
      const response = await fetch("/api/register-event", {
        method:"POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({lang,slug,day,name:data.get("name"),phone:data.get("phone"),
          guests:Number(data.get("guests")),website:data.get("website"),consent:data.has("consent")}),
      });
      setState(response.ok ? (await response.json()).ok === true ? 200 : 503 : response.status);
    } catch { setState(503); }
  }
  return <section className="programme-form" id="register" aria-labelledby="register-title">
    <h2 id="register-title">{hi ? "कार्यक्रम पंजीकरण" : "Request a place"}</h2>
    {state === 200 ? <p role="status">{hi ?
      "इस नंबर का अनुरोध दर्ज है। यह स्थान की पुष्टि नहीं है। बदलाव या पुष्टि के लिए आश्रम से संपर्क करें।" :
      "A request is on file for this number. A place is not guaranteed. Contact the Ashram for changes or confirmation."}</p> :
      <form onSubmit={submit}>
        <fieldset disabled={state === 1 || state === 409}>
          <label>{hi ? "पूरा नाम" : "Full name"}<input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
          <label>{hi ? "भारतीय मोबाइल नंबर" : "Indian mobile number"}<input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={24} required /></label>
          <label>{hi ? "आप सहित कुल सदस्य" : "People including you"}
            <select name="guests">{Array.from({length:10},(_,i) => <option key={i}>{i+1}</option>)}</select>
          </label>
          <input name="website" hidden tabIndex={-1} autoComplete="off" />
          <label className="consent"><input type="checkbox" required name="consent" />
            {hi ? "इस कार्यक्रम के लिए आश्रम मुझसे फोन पर संपर्क कर सकता है।" : "The Ashram may call me about this programme."}
          </label>
          <button type="submit">{state === 1 ? "…" : hi ? "अनुरोध भेजें" : "Send request"}</button>
        </fieldset>
        {state >= 400 && <p role="alert">{state === 400 ? (hi ? "नाम और मोबाइल नंबर जाँचें।" : "Check your name and Indian mobile number.") :
          state === 409 ? (hi ? "तिथि बदल गई है या पंजीकरण बंद है।" : "The date has changed or registration is closed.") :
          state === 429 ? (hi ? "कुछ देर बाद प्रयास करें।" : "Please wait before trying again.") :
          (hi ? "पुष्टि नहीं हो सकी। आश्रम से संपर्क करें।" : "We couldn’t confirm your request. Please contact the Ashram.")}</p>}
      </form>}
    <div className="mt-4 flex gap-5 text-sm underline">
      <Link href={localizedPath(lang,"/contact")}>{hi ? "संपर्क" : "Contact the Ashram"}</Link>
      <Link href={localizedPath(lang,"/privacy")}>{hi ? "गोपनीयता" : "Privacy"}</Link>
    </div>
  </section>;
}

"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Copy, Flame, HandHeart, Soup, Droplets } from "lucide-react";
import { categories, interests, periods, stages, sevaSelection, type Category } from "@/lib/seva";
import { localizedPath } from "@/lib/site";
import { zone } from "@/lib/daily";
import type { Lang } from "@/lib/types";

const icons = {puja:Flame,rudrabhishek:Droplets,bhandara:Soup,volunteer:HandHeart};
type Review = {category:Category; status:keyof typeof stages; scheduledAt:string|null; note:string};

export function SevaDesk({lang,today,initial}: {lang:Lang;today:string;initial?:string}) {
  const hi = lang === "hi";
  const [selection,select] = useState(sevaSelection(initial));
  const {category,interest} = selection;
  const [checking,setChecking] = useState(initial === "status");
  const [reference,setReference] = useState("");
  const [mobile,setMobile] = useState("");
  const [submitted,setSubmitted] = useState(false);
  const [review,setReview] = useState<Review|null>(null);
  const [copied,setCopied] = useState(false);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const attempt = useRef<{body:string;token:string}|null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const ritual = category === "puja" || category === "rudrabhishek";
  const choices = Object.entries(interests[category]);
  function mode(lookup:boolean) {
    setChecking(lookup);
    setReview(null);
    setError("");
    setSubmitted(false);
    setCopied(false);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const fields = Object.fromEntries(data.entries());
    setBusy(true);
    setError("");
    setReview(null);
    try {
      const values = {...fields,lang,category,interest,consent:data.has("consent")};
      const payload = JSON.stringify(values);
      if (!checking && attempt.current?.body !== payload) {
        attempt.current = {body:payload,token:crypto.randomUUID()};
      }
      const response = await fetch(checking ? "/api/seva?status=1" : "/api/seva",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:checking ? JSON.stringify({phone:mobile,reference}) :
          JSON.stringify({...values,token:attempt.current?.token}),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        if (response.status === 400) setError(hi ? "कृपया भरे हुए विवरण और मोबाइल नंबर जाँचें।" : "Check your details and Indian mobile number.");
        else if (response.status === 404) setError(hi ? "अनुरोध नहीं मिला। संदर्भ और मोबाइल नंबर जाँचें।" : "No match. Check the reference and mobile number.");
        else if (response.status === 422) setError(hi ? "आज या आगे की तारीख चुनें।" : "Choose today or a later date in India.");
        else if (response.status === 429) setError(hi ? "कुछ देर बाद पुनः प्रयास करें।" : "Please wait a few minutes before retrying.");
        else throw new Error();
        return;
      }
      if (checking) {
        setReview(result);
      } else {
        if (!result.reference) throw new Error();
        setReference(result.reference);
        setSubmitted(true);
        attempt.current = null;
        requestAnimationFrame(()=>heading.current?.focus());
      }
    } catch {
      setError(hi ? "पुष्टि नहीं हो सकी। फिर प्रयास करें या आश्रम से संपर्क करें।" : "Could not confirm. Retry or contact the Ashram.");
    } finally { setBusy(false); }
  }

  const phoneField = <label>{hi ? "भारतीय मोबाइल नंबर" : "Indian mobile number"}
    <input name="phone" type="tel" autoComplete="tel" required maxLength={24} value={mobile}
      onChange={e=>{setMobile(e.target.value);setReview(null);}} />
  </label>;

  return <div className="seva-desk">
    <div className="seva-modes">
      <button disabled={busy} aria-pressed={!checking} onClick={()=>{if(checking || submitted) {setMobile("");setReference("");mode(false);}}}>{hi?"नया अनुरोध":"New request"}</button>
      <button disabled={busy} aria-pressed={checking} onClick={()=>mode(true)}>{hi?"स्थिति देखें":"Check status"}</button>
    </div>
    {submitted ? <div className="seva-result" role="status">
      <CheckCircle2 size={36} aria-hidden />
      <h2 tabIndex={-1} ref={heading}>{hi?"अनुरोध दर्ज हो गया":"Request received"}</h2>
      <p>{hi?"तारीख अभी तय नहीं हुई है। इस निजी संदर्भ को सहेजें और अपने मोबाइल नंबर से स्थिति देखें।":
        "Your date is awaiting approval. Save this private reference and use it with your mobile number to check status."}</p>
      <code>{reference}</code>
      <button onClick={async()=>{
        try {await navigator.clipboard.writeText(reference);setCopied(true);}
        catch {setError(hi?"ऊपर दिया संदर्भ चुनकर कॉपी करें।":"Select the reference above and copy it.");}
      }}><Copy size={16} aria-hidden /> {copied ? (hi?"कॉपी हो गया":"Copied") : hi?"संदर्भ कॉपी करें":"Copy reference"}</button>
      <button onClick={()=>mode(true)}>{hi?"स्थिति देखें":"Check status"}</button>
      <button onClick={()=>{setMobile("");setReference("");mode(false);}}>{hi?"दूसरा अनुरोध":"Another request"}</button>
    </div> :
    <form key={checking?"lookup":"create"} onSubmit={submit} method="post">
      <fieldset disabled={busy}>
        {checking ? <>
          <label className="full">{hi?"निजी संदर्भ संख्या":"Private request reference"}
            <input value={reference} required maxLength={40} autoComplete="off" onChange={e=>{setReference(e.target.value);setReview(null);}} />
          </label>
          {phoneField}
        </> : <>
          <div className="seva-options full" role="group" aria-label={hi?"सेवा चुनें":"Choose a service"}>
            {(Object.keys(categories) as Category[]).map(key=>{
              const Icon = icons[key];
              return <button key={key} type="button" aria-pressed={category===key}
                onClick={()=>{select(sevaSelection(key));setError("");}}>
                <Icon size={24} aria-hidden />{categories[key][lang]}
              </button>;
            })}
          </div>
          <p className="full seva-instructions">{ritual ?
            (hi?"पूजा का प्रकार और अपनी पसंद की तारीख चुनें। संकल्प का विवरण स्वैच्छिक है।":"Choose your ritual and preferred date. Sankalp details are optional.") :
            category==="bhandara" ? (hi?"सहयोग का तरीका चुनें। राशि और व्यवस्था आश्रम से तय करें। यहाँ भुगतान नहीं लिया जाता।":"Tell us how you’d like to help. Discuss arrangements with the Ashram before making any payment.") :
            (hi?"सेवा का क्षेत्र और अपनी उपलब्धता बताएँ। आश्रम आपकी ड्यूटी की पुष्टि करेगा।":"Choose how and when you can help. The Ashram will review your availability.")}</p>
          {choices.length>1 && <label className="full">{hi?"सेवा का प्रकार":"Type of service"}
            <select value={interest} onChange={e=>select({category,interest:e.target.value})}>
              {choices.map(([value,label])=><option key={value} value={value}>{label[lang]}</option>)}
            </select>
          </label>}
          <label>{hi?"पूरा नाम":"Full name"}<input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
          {phoneField}
          <label>{hi?"पसंद की तारीख":"Preferred date"}<input type="date" name="day" min={today} required /></label>
          <label>{hi?"पसंद का समय (IST)":"Preferred time (IST)"}
            <select name="period">{Object.entries(periods).map(([key,label])=><option key={key} value={key}>{label[lang]}</option>)}</select>
          </label>
          {ritual && <details className="full">
            <summary>{hi?"संकल्प और गोत्र (वैकल्पिक)":"Sankalp and gotra (optional)"}</summary>
            <label>{hi?"संकल्प का नाम":"Name for the Sankalp"}<input name="sankalpName" maxLength={150} autoComplete="off" /></label>
            <label>{hi?"गोत्र":"Gotra"}<input name="gotra" maxLength={80} autoComplete="off" /></label>
            <label>{hi?"संकल्प का उद्देश्य":"Intention for the ritual"}<textarea name="sankalp" maxLength={400} rows={2} /></label>
          </details>}
          <label className="full" key={category}>{category==="volunteer" ? (hi?"कौशल और उपलब्धता":"Skills and availability") :
            category==="bhandara" ? (hi?"भोजन की संख्या या सामग्री का विवरण":"Meals or supplies you can sponsor") : hi?"अन्य जानकारी":"Additional information"}
            <span> {hi?"(वैकल्पिक)":"(optional)"}</span>
            <textarea name="details" rows={3} maxLength={600} />
          </label>
          <input name="website" hidden tabIndex={-1} autoComplete="off" />
          <label className="full consent"><input type="checkbox" name="consent" required />
            {hi?"मैं आश्रम को इस अनुरोध के विवरण सुरक्षित रखने और मुझसे फोन पर संपर्क करने की अनुमति देता हूँ।":"I agree that the Ashram may store these details and call me about this request."}
          </label>
        </>}
        <button type="submit" className="seva-submit"><CalendarDays size={18} aria-hidden />
          {busy?"…":checking?(hi?"स्थिति देखें":"Check status"):(hi?"अनुरोध भेजें":"Send request")}
        </button>
      </fieldset>
    </form>}
    {error && <p role="alert">{error}</p>}
    {review && <div className="seva-result" role="status">
      <p>{categories[review.category][lang]}</p>
      <h2>{stages[review.status][lang]}</h2>
      {review.scheduledAt && <time dateTime={review.scheduledAt}>{new Date(review.scheduledAt).toLocaleString(hi?"hi-IN":"en-IN",{
        timeZone:zone,dateStyle:"full",timeStyle:"short",
      })} IST</time>}
      {review.note && <p>{review.note}</p>}
    </div>}
    <div className="seva-help">
      <Link href={localizedPath(lang,"/privacy")}>{hi?"गोपनीयता":"Privacy"}</Link>
      <Link href={localizedPath(lang,"/contact")}>{hi?"बदलाव या रद्द करने के लिए संपर्क करें":"Contact us to change or cancel"}</Link>
    </div>
  </div>;
}

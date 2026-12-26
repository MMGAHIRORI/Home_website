"use client";

import { usePathname } from "next/navigation";

export default function VisitorError() {
  const hi = !usePathname()?.startsWith("/en");
  return (
    <section role="alert" className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-heading text-3xl text-maroon">
        {hi ? "पृष्ठ लोड नहीं हुआ" : "This page couldn’t load"}
      </h1>
      <p className="my-5 leading-7 text-muted">
        {hi ? "अपना इंटरनेट कनेक्शन जाँचें। यदि आपने भुगतान किया है, तो दोबारा भुगतान करने से पहले आश्रम से पुष्टि करें।" :
          "Check your connection. If you made a payment, confirm it with the Ashram before paying again."}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <button className="rounded-full bg-maroon px-6 py-3 text-cream" onClick={()=>window.location.reload()}>
          {hi ? "फिर प्रयास करें" : "Try again"}
        </button>
        <a className="px-4 py-3 text-maroon underline" href={hi?"/hi":"/en"}>
          {hi ? "मुख्य पृष्ठ" : "Ashram home"}
        </a>
      </div>
    </section>
  );
}

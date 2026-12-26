"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { localizedPath } from "@/lib/site";

export function NotFoundContent() {
  const lang = usePathname()?.startsWith("/en") ? "en" : "hi";
  const hi = lang === "hi";
  return (
    <section aria-labelledby="lost-title" className="bg-cream px-5 py-12 sm:py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2 md:gap-14">
        <Image src="/brand/shiv-darshan.svg" width={600} height={400} unoptimized
          alt={hi ? "दीपों के बीच शिवलिंग पर पुष्प अर्पित करता भक्त" : "A devotee offering flowers to the Shivling by lamplight"}
          className="w-full rounded-3xl border border-gold/40 shadow-xl" />
        <div className="text-center md:text-left">
          <p className="font-heading text-7xl text-saffron-deep">404</p>
          <h1 id="lost-title" className="mt-3 font-heading text-3xl font-semibold leading-snug text-maroon sm:text-4xl">
            {hi ? "यह पृष्ठ नहीं मिला" : "This path doesn’t lead to the Ashram"}
          </h1>
          <p className="mt-4 leading-7 text-muted">{hi ? "शायद लिंक बदल गया है। मुख्य पृष्ठ पर लौटें या आज के दर्शन और आरती का समय देखें।" : "The link may have changed. Return home or see today’s darshan and aarti timings."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link className="rounded-full bg-maroon px-6 py-3 text-cream" href={localizedPath(lang)}>{hi ? "मुख्य पृष्ठ" : "Ashram home"}</Link>
            <Link className="rounded-full border border-maroon px-6 py-3 text-maroon" href={localizedPath(lang,"/daily-darshan")}>{hi ? "आज के दर्शन" : "Daily darshan"}</Link>
            <Link className="px-3 py-3 text-maroon underline underline-offset-4" href={localizedPath(lang,"/contact")}>{hi ? "संपर्क करें" : "Contact us"}</Link>
          </div>
          <p lang="hi" className="mt-8 text-saffron-deep">ॐ नमः शिवाय</p>
        </div>
      </div>
    </section>
  );
}

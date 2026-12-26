import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sunrise, Sunset } from "lucide-react";
import { dayLabel, indiaDay, photoTitle, scheduleFor, shiftDay } from "@/lib/daily";
import { getDarshan, getSchedule } from "@/lib/content-fetch";
import { panchang } from "@/lib/panchang";
import { localizedPath } from "@/lib/site";
import type { Lang, SiteSettings } from "@/lib/types";

export async function DailyGuide({lang, settings, full = false, today = indiaDay()}: {
  lang: Lang; settings: SiteSettings; full?: boolean; today?: string;
}) {
  const hi = lang === "hi";
  const path = localizedPath(lang, "/daily-darshan");
  const [photos, rows] = await Promise.all([getDarshan(today), getSchedule(today)]);
  const latest = photos[0];
  const calendar = panchang(today, lang, settings.mapPin);
  const day = dayLabel(today,lang);
  const fields = calendar && [
    [hi ? "तिथि" : "Tithi", calendar.tithi],
    [hi ? "पक्ष" : "Paksha", calendar.paksha],
    [hi ? "नक्षत्र" : "Nakshatra", calendar.nakshatra],
    [hi ? "योग" : "Yoga", calendar.yoga],
    [hi ? "करण" : "Karana", calendar.karana],
  ];
  return (
    <section className="daily-guide container-shell" aria-label={hi ? "आज का दिन" : "Today at the Ashram"}>
      {!full && <Link className="daily-highlight" href={path}>
        <span className="relative block aspect-[3/4] overflow-hidden rounded-t-full">
          <Image fill sizes="180px" src={latest?.src || "/images/baba-bhuthnath.webp"}
            className="object-cover" alt={latest ? photoTitle(latest,lang) : (hi ? "बाबा भूतनाथ दरबार" : "Baba Bhuthnath Darbar")} />
        </span>
        <div>
          <h2>{!latest ? (hi ? "दर्शन एवं आरती" : "Darshan & aarti") :
            latest.day === today ? (hi ? "आज के दर्शन" : "Today’s darshan") : (hi ? "नवीनतम दर्शन" : "Latest darshan")}</h2>
          {latest ? <p>{photoTitle(latest,lang)}<br />{dayLabel(latest.day,lang)}</p> :
            <p>{hi ? "दैनिक चित्र अभी उपलब्ध नहीं हैं।" : "Daily photographs have not been published yet."}</p>}
          <span className="guide-link">{hi ? "दर्शन व आरती समय देखें" : "Photos & aarti times"} <ArrowRight size={18} aria-hidden /></span>
        </div>
      </Link>}
      <div className="panchang">
        <h2>{hi ? "आज का पंचांग" : "Today’s Panchang"}</h2>
        <p><time dateTime={today}>{day}</time> · {hi ? "अहिरोरी" : "Ahirori"} · IST</p>
        {calendar && fields ? <>
          <div className="sun-times">
            <span><Sunrise aria-hidden size={20} />{hi ? "सूर्योदय" : "Sunrise"} {calendar.sunrise}</span>
            <span><Sunset aria-hidden size={20} />{hi ? "सूर्यास्त" : "Sunset"} {calendar.sunset}</span>
          </div>
          <dl>{fields.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <p className="guide-note">{hi ? "सूर्योदय के समय का अनुमानित पंचांग। व्रत की तिथि आश्रम से पूछें।" : "Approximate values at sunrise. Confirm observance dates with the Ashram."}</p>
          {full && <div className="moon-days">
            {calendar.newMoon && <p>{hi ? "अगली अमावस्या" : "Next new moon"} · {dayLabel(indiaDay(calendar.newMoon),lang)}</p>}
            {calendar.fullMoon && <p>{hi ? "अगली पूर्णिमा" : "Next full moon"} · {dayLabel(indiaDay(calendar.fullMoon),lang)}</p>}
          </div>}
        </> : <p>{hi ? "पंचांग अभी उपलब्ध नहीं है।" : "Panchang is currently unavailable."}</p>}
      </div>
      {full && <div className="aarti-week">
        <h2>{hi ? "आरती समय" : "Aarti schedule"}</h2>
        <p>{hi ? "अगले सात दिन · भारतीय समय" : "Next seven days · IST"}</p>
        <ul>{Array.from({length: 7}, (_, i) => {
          const date = shiftDay(today, i);
          const entry = scheduleFor(date, rows, settings.routineAarti);
          return <li key={date}>
            <time dateTime={date}>{dayLabel(date,lang)}</time>
            <div>
              {entry.hours?.[lang] || <a className="underline" href={"tel:" + settings.phoneHref}>{hi ? "समय पूछें" : "Call for hours"}</a>}
              {entry.note?.[lang] && <small>{entry.note[lang]}</small>}
            </div>
          </li>;
        })}</ul>
      </div>}
    </section>
  );
}

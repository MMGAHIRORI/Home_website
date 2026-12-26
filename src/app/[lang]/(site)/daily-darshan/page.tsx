import Link from "next/link";
import { DailyGuide } from "@/components/DailyGuide";
import { DarshanPhoto } from "@/components/DarshanPhoto";
import { getDarshan, getEvents, getSiteSettings } from "@/lib/content-fetch";
import { dayLabel, indiaDay, validDay } from "@/lib/daily";
import { pageMetadata } from "@/lib/seo";
import { localizedPath } from "@/lib/site";
import { assertLang } from "@/lib/utils";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{day?: string}> };

export async function generateMetadata({params}: Props) {
  const lang = assertLang((await params).lang);
  return pageMetadata({
    lang, path: "/daily-darshan",
    title: lang === "hi" ? "दैनिक दर्शन, पंचांग और आरती" : "Daily darshan, Panchang and aarti",
    description: lang === "hi" ? "अहिरोरी के दैनिक दर्शन चित्र, पंचांग और आरती का साप्ताहिक समय।" :
      "Morning and evening darshan photographs, Ahirori Panchang and the Ashram’s weekly aarti schedule.",
  });
}

export default async function DailyDarshanPage({ params, searchParams }: Props) {
  const lang = assertLang((await params).lang);
  const hi = lang === "hi";
  const path = localizedPath(lang, "/daily-darshan");
  const today = indiaDay();
  const requested = (await searchParams).day;
  const selected = validDay(requested) && requested <= today ? requested : undefined;
  const [settings, recent, events] = await Promise.all([getSiteSettings(lang), getDarshan(today), getEvents(lang)]);
  const day = selected ?? recent[0]?.day ?? today;
  const photos = requested && !selected ? [] : selected ? await getDarshan(day,true) : recent.filter(p => p.day === day);
  const dates = [...new Set(recent.map(p => p.day))];
  const confirmed = events.filter(e => e.dateISO && e.status === "upcoming").slice(0,4);
  return (
    <>
      <section className="daily-archive container-shell">
        <h1>{hi ? "दैनिक दर्शन" : "Daily darshan"}</h1>
        <p>{hi ? "श्री बाबा भूतनाथ दरबार · अहिरोरी" : "Shri Baba Bhuthnath Darbar · Ahirori"}</p>
        <form action={path} method="get" key={day}>
          <label>{hi ? "चित्र की तिथि" : "Photo date"}
            <input type="date" name="day" required max={today} defaultValue={day} />
          </label>
          <button type="submit">{hi ? "देखें" : "View"}</button>
          <Link href={path}>{hi ? "नवीनतम" : "Latest"}</Link>
        </form>
        {!requested && day !== today && <p role="status">{hi ?
          "आज का चित्र अभी उपलब्ध नहीं है। नीचे नवीनतम दर्शन हैं।" :
          "Today’s photograph is not available yet. Showing the latest darshan."}</p>}
        {photos.length ? <div className="darshan-pair">
          {photos.map(photo => <DarshanPhoto key={photo.day + photo.session} photo={photo} lang={lang} />)}
        </div> : <p className="empty-darshan" role="status">
          {hi ? "इस दिन के लिए कोई चित्र प्रकाशित नहीं हुआ है।" : "No photograph has been published for this date."}
        </p>}
        {dates.length > 0 && <details>
          <summary>{hi ? "पिछले दर्शन" : "Recent darshan dates"}</summary>
          <div className="archive-links">{dates.map(date =>
            <Link key={date} href={path + "?day=" + date} aria-current={date === day ? "date" : undefined}>{dayLabel(date,lang)}</Link>
          )}</div>
        </details>}
      </section>
      <DailyGuide lang={lang} settings={settings} full today={today} />
      {confirmed.length > 0 && <section className="container-shell pb-14">
        <h2 className="font-heading text-2xl text-maroon">{hi ? "आगामी कार्यक्रम" : "Upcoming programmes"}</h2>
        {confirmed.map(e => <Link key={e.slug} className="guide-link" href={localizedPath(lang, "/events/" + e.slug)}>
          {dayLabel(e.dateISO!.slice(0,10), lang)} · {e.title[lang]}
        </Link>)}
      </section>}
    </>
  );
}

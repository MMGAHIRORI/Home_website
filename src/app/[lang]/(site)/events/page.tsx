import { OfflineEvents } from "@/components/AppOptions";
import { ProgrammeCalendar } from "@/components/ProgrammeCalendar";
import { indiaDay } from "@/lib/daily";
import Link from "next/link";
import {
  CalendarClock,
  CalendarDays,
  Check,
  Info,
  MapPin,
  Sparkles,
} from "lucide-react";

import { ButtonLink } from "@/components/ButtonLink";
import { EventCard } from "@/components/EventCard";
import { JsonLd } from "@/components/JsonLd";
import { Ornament } from "@/components/Ornament";
import { PageHero } from "@/components/PageHero";
import { VisitCta } from "@/components/VisitCta";
import { eventsPage } from "@/content/events";
import { getEvents, getSiteSettings } from "@/lib/content-fetch";
import { localizedPath, siteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { assertLang } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  return pageMetadata({
    lang,
    path: "/events",
    title:
      lang === "hi"
        ? "उत्सव एवं कार्यक्रम — महर्षि मंगल गिरि आश्रम"
        : "Festivals & Events — Maharshi Mangal Giri Ashram",
    description: eventsPage.description[lang],
    image: "/images/events-banner.webp",
  });
}

export default async function EventsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const siteSettings = await getSiteSettings(lang);
  const allEvents = await getEvents(lang);
  const upcoming = allEvents.filter(event => event.status === "upcoming" && event.dateISO);
  const tentative = allEvents.filter(event => event.status === "upcoming" && !event.dateISO);
  const pastEvents = allEvents.filter((event) => event.status === "past");

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteUrl}/${lang}/events#page`,
    url: `${siteUrl}/${lang}/events`,
    name: eventsPage.title[lang],
    description: eventsPage.description[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#ashram` },
    hasPart: upcoming.map((event) => ({
      "@type": "WebPage",
      name: event.title[lang],
      url: `${siteUrl}/${lang}/events/${event.slug}`,
    })),
  };

  return (
    <>
      <JsonLd data={collectionSchema} />
      <PageHero
        lang={lang}
        eyebrow={eventsPage.eyebrow[lang]}
        title={eventsPage.title[lang]}
        description={eventsPage.description[lang]}
        breadcrumbs={[
          {
            label: { hi: "उत्सव एवं कार्यक्रम", en: "Festivals & Events" },
          },
        ]}
      />

      <section className="py-10 sm:py-14">
        <div className="container-shell">
          <OfflineEvents lang={lang} lines={upcoming.filter(e=>e.dateISO && e.dateISO>=indiaDay()).slice(0,30).map(e=>e.dateISO+" · "+e.title[lang])}/>
          <ProgrammeCalendar lang={lang} today={indiaDay()} entries={allEvents.flatMap(event =>
            event.dateISO ? [{day:event.dateISO.slice(0,10), title:event.title[lang], slug:event.slug,
              open:Boolean(event.registrationOpen && event.status === "upcoming"), upcoming:event.status === "upcoming"}] : []
          )} />

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/35 bg-gold/[0.07] px-5 py-4">
            <p className="flex items-start gap-3 text-[11px] leading-6 text-muted">
              <CalendarClock
                className="mt-1 h-4 w-4 shrink-0 text-gold-dark"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              {eventsPage.dateNotice[lang]}
            </p>
            <a
              href={`tel:${siteSettings.phoneHref}`}
              className="inline-flex items-center gap-2 rounded-full border border-maroon/25 px-4 py-2 text-[10px] font-medium text-maroon transition-colors hover:border-maroon hover:bg-cream"
            >
              {lang === "hi" ? "पुष्टि के लिए फोन करें" : "Call to confirm"}
            </a>
          </div>

          <div className="mt-12">
            <div className="flex items-center justify-between gap-4">
              <h2 className="flex items-center gap-2.5 font-heading text-2xl font-semibold text-maroon">
                <Sparkles className="h-4 w-4 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {eventsPage.upcomingLabel[lang]}
              </h2>
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted/60">
                {String(upcoming.length).padStart(2, "0")}
              </span>
            </div>

            {upcoming.length > 0 ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((event) => (
                  <EventCard
                    key={event.slug}
                    lang={lang}
                    event={event}
                    featured={event.featured}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-dashed border-gold/40 bg-cream-deep/40 px-6 py-12 text-center">
                <CalendarDays className="mx-auto h-7 w-7 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
                <p className="mt-4 text-sm text-muted">
                  {lang === "hi"
                    ? "आगामी कार्यक्रमों की पुष्ट सूचना शीघ्र प्रकाशित की जाएगी।"
                    : "Confirmed information about upcoming programmes will be published soon."}
                </p>
              </div>
            )}
          </div>

          {tentative.length > 0 && (
            <details className="mt-10 rounded-2xl border border-line bg-cream-light p-5">
              <summary className="cursor-pointer font-heading text-xl font-semibold text-maroon">
                {lang === "hi" ? "तिथि की पुष्टि बाकी है" : "Awaiting confirmed dates"} ({tentative.length})
              </summary>
              <div className="mt-5 grid gap-4 lg:grid-cols-3">
                {tentative.map(event => <EventCard key={event.slug} event={event} lang={lang} />)}
              </div>
            </details>
          )}

          <div className="mt-16">
            <h2 className="font-heading text-2xl font-semibold text-maroon">
              {eventsPage.pastLabel[lang]}
            </h2>
            {pastEvents.length > 0 ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pastEvents.map((event) => (
                  <EventCard key={event.slug} lang={lang} event={event} />
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-line bg-cream-light px-5 py-6">
                <p className="text-[12px] leading-6 text-muted">
                  {eventsPage.pastEmpty[lang]}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-y border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-gold/60" aria-hidden="true" />
              <p className="text-[10px] uppercase tracking-[0.26em] text-saffron-deep">
                {lang === "hi" ? "उत्सव सेवा" : "Festival seva"}
              </p>
            </div>
            <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight text-maroon">
              {lang === "hi"
                ? "उत्सव और भंडारा सेवा में सहभागी हों"
                : "Participate in festival and bhandara seva"}
            </h2>
            <p className="mt-4 max-w-xl text-[14px] leading-8 text-muted">
              {lang === "hi"
                ? "किसी उत्सव, कथा, यज्ञ अथवा भंडारा सेवा में सहयोग करने की इच्छा हो तो सेवा एवं दान पृष्ठ से सहयोग करें या आश्रम से संपर्क करें। किसी भी कार्यक्रम की अपुष्ट तिथि या शुल्क प्रकाशित नहीं किया गया है।"
                : "If you wish to support a festival, katha, yagya or bhandara seva, you may contribute via our Donation & Seva page or contact the Ashram directly. No unconfirmed event date or mandatory fee is published."}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={localizedPath(lang, "/contact")}>
                {ui.common.contactAshram[lang]}
              </ButtonLink>
              <ButtonLink href={localizedPath(lang, "/donate")} variant="secondary">
                {lang === "hi" ? "सेवा एवं दान" : "Seva and giving"}
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-cream-light p-6">
            <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-gold-dark">
              <Info className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
              {lang === "hi" ? "आगमन से पूर्व" : "Before arriving"}
            </p>
            <ul className="mt-4 space-y-3">
              {[
                {
                  hi: "किसी भी कार्यक्रम की तिथि की पुष्टि आश्रम से करें।",
                  en: "Confirm any programme date directly with the Ashram.",
                },
                {
                  hi: "यात्रा की योजना पुष्टि के बाद ही बनाएँ।",
                  en: "Plan your travel only after confirmation.",
                },
                {
                  hi: "स्थानीय मार्ग एवं व्यवस्था की जानकारी लें।",
                  en: "Ask for local route and arrangement guidance.",
                },
              ].map((item) => (
                <li key={item.en} className="flex items-start gap-2.5 text-[11px] leading-5 text-muted">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                    <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  {item[lang]}
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-start gap-2.5 border-t border-line pt-4 text-[11px] leading-6 text-muted">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {siteSettings.address[lang]}
            </p>
            <Link
              href={localizedPath(lang, "/contact")}
              className="mt-4 inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
            >
              {ui.common.directions[lang]}
            </Link>
          </div>
        </div>
        <Ornament className="mt-14 opacity-60" />
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

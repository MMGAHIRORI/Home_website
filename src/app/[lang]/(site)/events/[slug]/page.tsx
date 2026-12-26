import { calendarFile } from "@/lib/event-calendar";
import { EventRegistration } from "@/components/EventRegistration";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Check,
  MapPin,
  Sparkles,
} from "lucide-react";

import { AshramContactCard } from "@/components/AshramContactCard";
import { EventCard } from "@/components/EventCard";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ShareButtons } from "@/components/ShareButtons";
import { VisitCta } from "@/components/VisitCta";
import { events } from "@/content/events";
import { getEvents } from "@/lib/content-fetch";
import { localizedPath, siteUrl } from "@/lib/site";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { assertLang, formatDate } from "@/lib/utils";

export const revalidate = 60;

export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const event = (await getEvents(lang)).find((item) => item.slug === slug);
  if (!event) return {};
  return pageMetadata({
    lang,
    path: `/events/${event.slug}`,
    title: `${event.title[lang]} — ${lang === "hi" ? "आश्रम कार्यक्रम" : "Ashram Programme"}`,
    description: event.summary[lang],
    image: event.image,
  });
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const allEvents = await getEvents(lang);
  const event = allEvents.find((item) => item.slug === slug);
  if (!event) notFound();

  const calendar=calendarFile(event,lang,siteUrl);
  const date = formatDate(event.dateISO, lang);
  const related = allEvents
    .filter((candidate) => candidate.slug !== event.slug)
    .slice(0, 3);

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/${lang}/events/${event.slug}#page`,
    url: `${siteUrl}/${lang}/events/${event.slug}`,
    name: event.title[lang],
    description: event.summary[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#ashram` },
    ...(event.image ? { primaryImageOfPage: absoluteUrl(event.image) } : {}),
  };

  return (
    <>
      <JsonLd data={pageSchema} />
      <PageHero
        lang={lang}
        eyebrow={lang === "hi" ? "आश्रम कार्यक्रम" : "Ashram programme"}
        title={event.title[lang]}
        description={event.summary[lang]}
        breadcrumbs={[
          {
            label: { hi: "उत्सव एवं कार्यक्रम", en: "Festivals & Events" },
            href: "/events",
          },
          { label: event.title },
        ]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[10px] font-medium text-saffron-deep">
                <CalendarDays className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                {date || event.dateNote[lang]}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream-light px-3.5 py-1.5 text-[10px] text-muted">
                <MapPin className="h-3 w-3 text-gold-dark" strokeWidth={1.8} aria-hidden="true" />
                {event.location[lang]}
              </span>
            </div>

            {!date && <div className="mt-7 rounded-2xl border border-gold/35 bg-gold/[0.07] p-5">
              <div className="flex items-start gap-3">
                <CalendarClock
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <p className="text-[11px] leading-6 text-muted">
                  {lang === "hi"
                    ? "इस कार्यक्रम की तिथि एवं समय की अंतिम पुष्टि आश्रम से करें। किसी अपुष्ट तिथि को अंतिम न मानें।"
                    : "Please confirm the final date and time of this programme with the Ashram. Do not treat any unconfirmed date as final."}
                </p>
              </div>
            </div>}

            <div className="prose-ashram mt-8">
              {event.description[lang].map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {calendar && (
              <a download={"ashram-"+event.dateISO+".ics"} href={"data:text/calendar;charset=utf-8,"+encodeURIComponent(calendar)}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon px-5 py-3 text-sm text-maroon">
                <CalendarDays size={17} aria-hidden />
                {lang==="hi" ? "कैलेंडर में जोड़ें (.ics)" : "Add to calendar (.ics)"}
              </a>
            )}
            {event.registrationOpen && event.dateISO && event.status === "upcoming" && (
              <EventRegistration key={event.slug + event.dateISO} lang={lang} slug={event.slug} day={event.dateISO} />
            )}
            <div className="mt-7 border-y border-line py-4">
              <ShareButtons
                lang={lang}
                url={`${siteUrl}/${lang}/events/${event.slug}`}
                title={event.title[lang]}
              />
            </div>

            {event.image && (
              <figure className="mt-10">
                <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-cream p-2 shadow-soft">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-cream-deep">
                    <Image
                      src={event.image}
                      alt={event.imageAlt?.[lang] ?? event.title[lang]}
                      fill
                      sizes="(max-width: 1024px) 92vw, 46rem"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                {event.imageAlt && (
                  <figcaption className="mt-3 text-[10px] leading-5 text-muted/80">
                    {event.imageAlt[lang]}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="mt-10">
              <h2 className="font-heading text-2xl font-semibold text-maroon">
                {lang === "hi" ? "सहभागिता से पहले" : "Before you participate"}
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    hi: "आश्रम से तिथि एवं समय की पुष्टि करें।",
                    en: "Confirm the date and time with the Ashram.",
                  },
                  {
                    hi: "परिवार के साथ आगमन की जानकारी दें।",
                    en: "Inform the Ashram if you are visiting with family.",
                  },
                  {
                    hi: "आश्रम की मर्यादा एवं स्वच्छता का पालन करें।",
                    en: "Respect the Ashram's dignity and cleanliness.",
                  },
                  {
                    hi: "सेवा-सहयोग की इच्छा पहले बताएँ।",
                    en: "Share any wish to support seva in advance.",
                  },
                ].map((item) => (
                  <li
                    key={item.en}
                    className="flex items-start gap-2.5 rounded-xl border border-line/80 bg-cream-light px-3.5 py-3 text-[11px] leading-5 text-muted"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                      <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    {item[lang]}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href={localizedPath(lang, "/events")}
                className="inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "सभी कार्यक्रम" : "All events"}
              </Link>
              <Link
                href={localizedPath(lang, "/news")}
                className="group inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                {ui.common.readMore[lang]} — {lang === "hi" ? "सूचनाएँ" : "Announcements"}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="space-y-5">
            <AshramContactCard
              lang={lang}
              note={
                lang === "hi"
                  ? "कार्यक्रम की पुष्टि, आगमन अथवा सेवा-सहयोग के लिए आश्रम से संपर्क करें।"
                  : "Contact the Ashram to confirm this programme, plan a visit or offer seva support."
              }
            />

            <div className="rounded-3xl border border-line bg-cream-light p-6">
              <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                <Sparkles className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "कार्यक्रम विवरण" : "Programme details"}
              </p>
              <dl className="mt-4 divide-y divide-line/80 text-[11px]">
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-muted/70">{lang === "hi" ? "तिथि" : "Date"}</dt>
                  <dd className="text-right font-medium text-maroon">
                    {date || event.dateNote[lang]}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-muted/70">{lang === "hi" ? "स्थान" : "Venue"}</dt>
                  <dd className="text-right font-medium text-maroon">
                    {event.location[lang]}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-muted/70">{lang === "hi" ? "प्रवेश" : "Entry"}</dt>
                  <dd className="text-right font-medium text-maroon">
                    {lang === "hi" ? "आश्रम से पुष्टि करें" : "Confirm with the Ashram"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-saffron-deep">
                {lang === "hi" ? "आगे देखें" : "Explore further"}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi" ? "आश्रम के अन्य अवसर" : "More occasions at the Ashram"}
              </h2>
            </div>
            <Link
              href={localizedPath(lang, "/events")}
              className="group inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
            >
              {lang === "hi" ? "सभी कार्यक्रम" : "All events"}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {related.map((candidate) => (
              <EventCard key={candidate.slug} lang={lang} event={candidate} />
            ))}
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bell, CalendarClock, Info } from "lucide-react";

import { JsonLd } from "@/components/JsonLd";
import { NewsCard } from "@/components/NewsCard";
import { PageHero } from "@/components/PageHero";
import { VisitCta } from "@/components/VisitCta";
import { newsPage } from "@/content/news";
import { getNews as getNewsItems } from "@/lib/content-fetch";
import { localizedPath, siteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { assertLang, formatDate } from "@/lib/utils";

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
    path: "/news",
    title:
      lang === "hi"
        ? "सूचनाएँ एवं अद्यतन — महर्षि मंगल गिरि आश्रम"
        : "News & Updates — Maharshi Mangal Giri Ashram",
    description: newsPage.description[lang],
    image: "/images/festival-invitation.webp",
  });
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const news = await getNewsItems(lang);
  const featured = news.find((item) => item.featured) ?? news[0];
  const rest = news.filter((item) => item.slug !== featured?.slug);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteUrl}/${lang}/news#page`,
    url: `${siteUrl}/${lang}/news`,
    name: newsPage.title[lang],
    description: newsPage.description[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#ashram` },
    hasPart: news.map((item) => ({
      "@type": "Article",
      headline: item.title[lang],
      url: `${siteUrl}/${lang}/news/${item.slug}`,
    })),
  };

  return (
    <>
      <JsonLd data={collectionSchema} />
      <PageHero
        lang={lang}
        eyebrow={newsPage.eyebrow[lang]}
        title={newsPage.title[lang]}
        description={newsPage.description[lang]}
        breadcrumbs={[
          {
            label: { hi: "सूचनाएँ", en: "Announcements" },
          },
        ]}
      />

      <section className="py-14 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-cream-light px-5 py-4">
            <p className="flex items-start gap-2.5 text-[11px] leading-6 text-muted">
              <CalendarClock
                className="mt-1 h-4 w-4 shrink-0 text-gold-dark"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              {newsPage.dateNote[lang]}
            </p>
            <Link
              href={localizedPath(lang, "/contact")}
              className="text-[10px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
            >
              {lang === "hi" ? "आश्रम से पुष्टि करें" : "Confirm with the Ashram"}
            </Link>
          </div>

          {featured && (
            <article className="mt-10 overflow-hidden rounded-3xl border border-gold/30 bg-cream-light shadow-soft">
              <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
                <div className="relative min-h-64 overflow-hidden bg-maroon-deep lg:min-h-full">
                  {featured.image ? (
                    <Image
                      src={featured.image}
                      alt={featured.imageAlt?.[lang] ?? featured.title[lang]}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center opacity-85"
                    />
                  ) : (
                    <div
                      className="absolute inset-0 opacity-40 [background:repeating-conic-gradient(from_0deg_at_80%_20%,rgba(214,166,79,0.3)_0deg_1deg,transparent_1deg_9deg)]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep via-maroon-deep/25 to-transparent" />
                  <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-cream/25 bg-maroon-deep/50 px-3 py-1.5 text-[9px] uppercase tracking-[0.16em] text-gold-light backdrop-blur-sm">
                    <Bell className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                    {featured.category[lang]}
                  </span>
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-9">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold-dark">
                    {formatDate(featured.publishedAt, lang) ||
                      (lang === "hi" ? "आश्रम सूचना" : "Ashram announcement")}
                  </p>
                  <h2 className="mt-3 text-balance font-heading text-2xl font-semibold leading-snug text-maroon sm:text-3xl">
                    {featured.title[lang]}
                  </h2>
                  <p className="mt-4 text-[13px] leading-7 text-muted">
                    {featured.excerpt[lang]}
                  </p>
                  <Link
                    href={localizedPath(lang, `/news/${featured.slug}`)}
                    className="group mt-6 inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
                  >
                    {lang === "hi" ? "पूरी सूचना पढ़ें" : "Read the full announcement"}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {!featured && (
            <div className="mt-10 rounded-3xl border border-dashed border-gold/40 bg-cream-deep/40 px-6 py-12 text-center">
              <Bell className="mx-auto h-7 w-7 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
              <p className="mt-4 text-sm text-muted">
                {lang === "hi"
                  ? "आश्रम की नवीनतम सूचनाएँ शीघ्र प्रकाशित की जाएँगी।"
                  : "Ashram announcements will be published here soon."}
              </p>
            </div>
          )}

          {rest.length > 0 && (
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {rest.map((item) => (
                <NewsCard key={item.slug} lang={lang} item={item} />
              ))}
            </div>
          )}

          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/[0.06] p-5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            <p className="text-[11px] leading-6 text-muted">
              {lang === "hi"
                ? "इस वेबसाइट पर प्रकाशित सूचनाएँ आश्रम द्वारा उपलब्ध कराई गई जानकारी पर आधारित हैं। किसी भी तिथि अथवा कार्यक्रम की अंतिम पुष्टि आश्रम से करें।"
                : "Announcements published here are based on information provided by the Ashram. Please confirm any date or programme directly with the Ashram."}
            </p>
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

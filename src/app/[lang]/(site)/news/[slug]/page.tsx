import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarClock,
  Info,
} from "lucide-react";

import { AshramContactCard } from "@/components/AshramContactCard";
import { JsonLd } from "@/components/JsonLd";
import { NewsCard } from "@/components/NewsCard";
import { PageHero } from "@/components/PageHero";
import { ShareButtons } from "@/components/ShareButtons";
import { VisitCta } from "@/components/VisitCta";
import { news as staticNews, newsPage } from "@/content/news";
import { getNews } from "@/lib/content-fetch";
import { localizedPath, siteUrl } from "@/lib/site";
import { articleSchema, pageMetadata } from "@/lib/seo";
import { assertLang, formatDate } from "@/lib/utils";

export const revalidate = 60;

export function generateStaticParams() {
  return staticNews.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const item = (await getNews(lang)).find((entry) => entry.slug === slug);
  if (!item) return {};
  return pageMetadata({
    lang,
    path: `/news/${item.slug}`,
    title: `${item.title[lang]} — ${lang === "hi" ? "आश्रम सूचना" : "Ashram Announcement"}`,
    description: item.excerpt[lang],
    image: item.image,
    type: "article",
  });
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const allNews = await getNews(lang);
  const item = allNews.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const date = formatDate(item.publishedAt, lang);
  const related = allNews
    .filter((candidate) => candidate.slug !== item.slug)
    .slice(0, 2);

  return (
    <>
      <JsonLd
        data={articleSchema({
          lang,
          title: item.title[lang],
          description: item.excerpt[lang],
          path: `/news/${item.slug}`,
          publishedAt: item.publishedAt,
          image: item.image,
        })}
      />
      <PageHero
        lang={lang}
        eyebrow={item.category[lang]}
        title={item.title[lang]}
        description={item.excerpt[lang]}
        breadcrumbs={[
          { label: { hi: "सूचनाएँ", en: "Announcements" }, href: "/news" },
          { label: item.title },
        ]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <article>
            <div className="flex flex-wrap items-center gap-3 border-b border-line pb-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[10px] font-medium text-saffron-deep">
                <Bell className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                {item.category[lang]}
              </span>
              <span className="inline-flex items-center gap-2 text-[10px] text-muted/70">
                <CalendarClock className="h-3 w-3 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {date || newsPage.dateNote[lang]}
              </span>
            </div>

            {item.image && (
              <figure className="mt-8">
                <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-cream p-2 shadow-soft">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-cream-deep">
                    <Image
                      src={item.image}
                      alt={item.imageAlt?.[lang] ?? item.title[lang]}
                      fill
                      priority
                      sizes="(max-width: 1024px) 92vw, 46rem"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                {item.imageAlt && (
                  <figcaption className="mt-3 text-[10px] leading-5 text-muted/80">
                    {item.imageAlt[lang]}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="prose-ashram mt-8">
              {item.body[lang].map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 border-y border-line py-4">
              <ShareButtons
                lang={lang}
                url={`${siteUrl}/${lang}/news/${item.slug}`}
                title={item.title[lang]}
              />
            </div>

            <div className="mt-9 rounded-2xl border border-line bg-cream-light p-5">
              <p className="flex items-start gap-3 text-[11px] leading-6 text-muted">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                {lang === "hi"
                  ? "सूचना में दी गई किसी भी तिथि, समय अथवा व्यवस्था की अंतिम पुष्टि आश्रम से संपर्क करके करें।"
                  : "Please confirm any date, time or arrangement mentioned in this announcement directly with the Ashram."}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href={localizedPath(lang, "/news")}
                className="inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "सभी सूचनाएँ" : "All announcements"}
              </Link>
              <Link
                href={localizedPath(lang, "/events")}
                className="group inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                {lang === "hi" ? "आगामी कार्यक्रम देखें" : "View upcoming events"}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </article>

          <div className="space-y-5">
            <AshramContactCard
              lang={lang}
              note={
                lang === "hi"
                  ? "इस सूचना से जुड़ी किसी भी जानकारी की पुष्टि आश्रम से करें।"
                  : "Please confirm any details related to this announcement with the Ashram."
              }
            />

            <div className="rounded-3xl border border-line bg-cream-light p-6">
              <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                {lang === "hi" ? "उपयोगी लिंक" : "Useful links"}
              </p>
              <ul className="mt-4 divide-y divide-line/80">
                {[
                  {
                    href: "/services",
                    label: { hi: "धार्मिक सेवाएँ", en: "Religious services" },
                  },
                  {
                    href: "/gallery",
                    label: { hi: "चित्र दीर्घा", en: "Photo gallery" },
                  },
                  {
                    href: "/donate",
                    label: { hi: "सेवा एवं दान", en: "Seva and giving" },
                  },
                  {
                    href: "/privacy",
                    label: { hi: "गोपनीयता नीति", en: "Privacy policy" },
                  },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={localizedPath(lang, link.href)}
                      className="group flex items-center justify-between gap-4 py-2.5 text-[11px] text-muted transition-colors hover:text-maroon"
                    >
                      {link.label[lang]}
                      <ArrowRight
                        className="h-3 w-3 text-gold-dark/60 transition-transform group-hover:translate-x-0.5"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line/80 bg-cream-deep/45 py-16 sm:py-20">
          <div className="container-shell">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi" ? "अन्य सूचनाएँ" : "More announcements"}
              </h2>
              <Link
                href={localizedPath(lang, "/news")}
                className="group inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                {lang === "hi" ? "सभी सूचनाएँ" : "All announcements"}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </Link>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {related.map((candidate) => (
                <NewsCard key={candidate.slug} lang={lang} item={candidate} />
              ))}
            </div>
          </div>
        </section>
      )}

      <VisitCta lang={lang} />
    </>
  );
}

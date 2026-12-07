import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarClock,
  Clock,
  MapPin,
  Phone,
} from "lucide-react";

import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { TempleCard } from "@/components/TempleCard";
import { VisitCta } from "@/components/VisitCta";
import { temples as staticTemples, templesPage } from "@/content/temples";
import { getSiteSettings, getTemples } from "@/lib/content-fetch";
import { localizedPath, mapsLink, siteUrl } from "@/lib/site";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { assertLang } from "@/lib/utils";

export const revalidate = 60;

export function generateStaticParams() {
  return staticTemples.map((temple) => ({ slug: temple.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const temple = (await getTemples(lang)).find((item) => item.slug === slug);
  if (!temple) return {};

  return pageMetadata({
    lang,
    path: `/temples/${temple.slug}`,
    title: `${temple.name[lang]} — ${lang === "hi" ? "आश्रम मंदिर" : "Ashram Temple"}`,
    description: temple.description[lang].split(/\n{2,}/)[0],
    image: temple.image,
  });
}

export default async function TempleDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);

  const templeList = await getTemples(lang);
  const siteSettings = await getSiteSettings(lang);
  const temple = templeList.find((item) => item.slug === slug);
  if (!temple) notFound();

  const paragraphs = temple.description[lang]
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const related = templeList
    .filter((item) => item.slug !== temple.slug)
    .slice(0, 3);

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "HinduTemple",
    "@id": `${siteUrl}/${lang}/temples/${temple.slug}#temple`,
    name: temple.name[lang],
    alternateName: temple.englishName,
    description: temple.description[lang],
    url: `${siteUrl}/${lang}/temples/${temple.slug}`,
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#ashram` },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ahirori",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    telephone: siteSettings.phoneHref,
    ...(temple.image ? { image: absoluteUrl(temple.image) } : {}),
  };

  return (
    <>
      <JsonLd data={pageSchema} />
      <PageHero
        lang={lang}
        eyebrow={temple.category[lang]}
        title={temple.name[lang]}
        description={templesPage.description[lang]}
        breadcrumbs={[
          { label: { hi: "मंदिर", en: "Temples" }, href: "/temples" },
          { label: temple.name },
        ]}
      />

      <section className="py-14 sm:py-20">
        <div className="container-shell grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-start lg:gap-14">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line bg-cream-deep shadow-soft sm:aspect-[16/11] lg:aspect-[4/5]">
              {temple.image ? (
                <Image
                  src={temple.image}
                  alt={temple.imageAlt?.[lang] ?? temple.name[lang]}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-10 text-center">
                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-gold/30 bg-cream-light text-gold-dark">
                    <span className="text-3xl" aria-hidden="true">ॐ</span>
                  </div>
                  <p className="max-w-xs text-[11px] leading-6 text-muted/70">
                    {ui.common.photoComingSoon[lang]}
                  </p>
                </div>
              )}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-maroon-deep/65 via-transparent to-transparent" />
            </div>
            <p className="mt-4 text-center text-[10px] leading-5 text-muted/70">
              {temple.imageCaption?.[lang] ?? temple.name[lang]}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-gold/60" aria-hidden="true" />
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-saffron-deep">
                {temple.category[lang]}
              </p>
            </div>
            <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight text-maroon sm:text-4xl">
              {temple.name[lang]}
            </h2>
            {lang === "hi" && (
              <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-muted/70">
                {temple.englishName}
              </p>
            )}

            <div className="prose-ashram mt-6">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-cream-light p-4">
                <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-muted/70">
                  <CalendarClock className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                  {lang === "hi" ? "दर्शन समय" : "Darshan timings"}
                </p>
                <p className="mt-2 text-[14px] font-semibold text-maroon">
                  {temple.details?.darshan?.[lang] ?? templesPage.darshanValue[lang]}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-cream-light p-4">
                <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-muted/70">
                  <Bell className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                  {lang === "hi" ? "संध्या आरती" : "Evening aarti"}
                </p>
                <p className="mt-2 text-[14px] font-semibold text-maroon">
                  {temple.details?.aarti?.[lang] ?? templesPage.aartiValue[lang]}
                </p>
              </div>
            </div>

            <p className="mt-5 flex items-start gap-2.5 text-[11px] leading-6 text-muted">
              <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {siteSettings.address[lang]}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={localizedPath(lang, "/contact")}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-maroon px-5 text-[11px] font-medium text-cream transition-colors hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {ui.common.contactAshram[lang]}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
              </Link>
              <a
                href={mapsLink(siteSettings)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-[11px] font-medium text-maroon transition-colors hover:border-gold hover:bg-cream-light"
              >
                <MapPin className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {ui.common.directions[lang]}
              </a>
              <a
                href={`tel:${siteSettings.phoneHref}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-[11px] font-medium text-maroon transition-colors hover:border-gold hover:bg-cream-light"
              >
                <Phone className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {siteSettings.phone}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-6">
              <Link
                href={localizedPath(lang, "/temples")}
                className="inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "सभी मंदिर" : "All temples"}
              </Link>
              <span className="inline-flex items-center gap-2 text-[10px] text-muted/70">
                <Clock className="h-3 w-3 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi"
                  ? "उत्सव की तिथियाँ आश्रम से पुष्टि करें"
                  : "Confirm festival dates with the Ashram"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line/80 bg-cream-deep/45 py-14 sm:py-20">
        <div className="container-shell">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-saffron-deep">
                {lang === "hi" ? "दर्शन के लिए" : "Continue your darshan"}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi" ? "आश्रम के अन्य मंदिर" : "More temples at the Ashram"}
              </h2>
            </div>
            <Link
              href={localizedPath(lang, "/temples")}
              className="group inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
            >
              {lang === "hi" ? "सभी मंदिर देखें" : "View all temples"}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.7} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((relatedTemple) => (
              <TempleCard key={relatedTemple.slug} lang={lang} temple={relatedTemple} />
            ))}
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

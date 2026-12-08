import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarClock,
  Clock,
  Info,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";
import { type ReactElement } from "react";

import { GalleryGrid } from "@/components/GalleryGrid";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { TempleCard } from "@/components/TempleCard";
import { VisitCta } from "@/components/VisitCta";
import { templesPage, type Temple } from "@/content/temples";
import { getSiteSettings, getTemples } from "@/lib/content-fetch";
import { localizedPath, mapsLink, siteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { ui } from "@/lib/ui";
import { assertLang } from "@/lib/utils";
import type { Lang } from "@/lib/types";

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
    path: "/temples",
    title: templesPage.title[lang],
    description: templesPage.description[lang],
    image: "/images/baba-bhuthnath.webp",
  });
}

function descriptionParagraphs(temple: Temple, lang: Lang): string[] {
  return temple.description[lang]
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export default async function TemplesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);

  const templeList = await getTemples(lang);
  const siteSettings = await getSiteSettings(lang);
  const mainTemple = templeList.find((temple) => temple.isMain) ?? templeList[0];
  const otherTemples = mainTemple
    ? templeList.filter((temple) => temple.slug !== mainTemple.slug)
    : [];

  const templeSchema = mainTemple
    ? {
        "@context": "https://schema.org",
        "@type": "HinduTemple",
        "@id": `${siteUrl}/${lang}/temples#temple`,
        name: mainTemple.name[lang],
        alternateName: mainTemple.englishName,
        description: mainTemple.description[lang],
        url: `${siteUrl}/${lang}/temples`,
        inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
        isPartOf: { "@id": `${siteUrl}/#ashram` },
        address: {
          "@type": "PostalAddress",
          addressLocality: "Ahirori",
          addressRegion: "Uttar Pradesh",
          addressCountry: "IN",
        },
        telephone: siteSettings.phoneHref,
      }
    : null;

  const lightboxItems = templeList
    .filter((temple) => Boolean(temple.image))
    .map((temple) => ({
      id: temple.slug,
      category: "ashram" as const,
      src: temple.image!,
      width: 700,
      height: 1120,
      alt: { hi: temple.name.hi, en: temple.englishName },
      caption: {
        hi: `${temple.name.hi} — ${temple.category.hi}`,
        en: `${temple.englishName} — ${temple.category.en}`,
      },
    }));

  return (
    <>
      {templeSchema && <JsonLd data={templeSchema} />}
      <PageHero
        lang={lang}
        eyebrow={templesPage.eyebrow[lang]}
        title={templesPage.title[lang]}
        description={templesPage.description[lang]}
        breadcrumbs={[
          {
            label: {
              hi: "मंदिर",
              en: "Temples",
            },
          },
        ]}
      />

      {/* Empty Temples State */}
      {templeList.length === 0 && (
        <section className="py-16 sm:py-20">
          <div className="container-shell">
            <div className="rounded-3xl border border-dashed border-gold/40 bg-cream-deep/40 px-6 py-12 text-center">
              <p className="text-sm text-muted">
                {lang === "hi"
                  ? "आश्रम परिसर के मंदिरों की जानकारी शीघ्र प्रकाशित की जाएगी।"
                  : "Information about the Ashram's temples will be published here soon."}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Featured Main Temple */}
      {mainTemple && (
        <section id="main-temple" className="border-b border-line/80 py-14 sm:py-20">
          <div className="container-shell">
            <div className="grid gap-9 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14">
              <div className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line bg-cream-deep shadow-soft sm:aspect-[16/11] lg:aspect-[4/5]">
                  {mainTemple.image ? (
                    <Image
                      src={mainTemple.image}
                      alt={mainTemple.imageAlt?.[lang] ?? mainTemple.name[lang]}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover object-center"
                      priority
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
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-maroon-deep/80 via-maroon-deep/5 to-transparent" />
                  <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-gold bg-gold px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-maroon-deep shadow-sm">
                    {templesPage.featuredLabel[lang]}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7">
                    <p className="text-[9px] uppercase tracking-[0.24em] text-gold-light">
                      {mainTemple.category[lang]}
                    </p>
                    <p className="mt-2 font-heading text-[22px] font-semibold leading-snug text-cream sm:text-[26px]">
                      {mainTemple.name[lang]}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-9 bg-gold/60" aria-hidden="true" />
                  <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-saffron-deep">
                    {templesPage.featuredLabel[lang]}
                  </p>
                </div>
                <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight text-maroon sm:text-4xl">
                  {mainTemple.name[lang]}
                </h2>
                {lang === "hi" && (
                  <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-muted/70">
                    {mainTemple.englishName}
                  </p>
                )}

                <div className="mt-5 space-y-3.5">
                  {descriptionParagraphs(mainTemple, lang).map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-[13px] leading-7 text-muted sm:text-[14px] sm:leading-8"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-cream-light p-4">
                    <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-muted/70">
                      <Clock className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                      {lang === "hi" ? "दर्शन समय" : "Darshan Timings"}
                    </p>
                    <p className="mt-2 text-[14px] font-semibold text-maroon">
                      {mainTemple.details?.darshan?.[lang] ?? templesPage.darshanValue[lang]}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-line bg-cream-light p-4">
                    <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-muted/70">
                      <Bell className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                      {lang === "hi" ? "संध्या आरती" : "Evening Aarti"}
                    </p>
                    <p className="mt-2 text-[14px] font-semibold text-maroon">
                      {mainTemple.details?.aarti?.[lang] ?? templesPage.aartiValue[lang]}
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
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* All Temples Grid */}
      {otherTemples.length > 0 && (
        <section id="all-temples" className="py-14 sm:py-20">
          <div className="container-shell">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-saffron-deep">
                  {templesPage.templesHeading[lang]}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                  {lang === "hi"
                    ? "आश्रम परिसर के पवित्र मंदिर"
                    : "Sacred temples within the Ashram campus"}
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
                <Info className="h-3 w-3 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {templeList.length} {lang === "hi" ? "मंदिर" : "temples"}
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {otherTemples.map((temple) => (
                <TempleCard key={temple.slug} lang={lang} temple={temple} />
              ))}
            </div>

            <p className="mt-9 text-center text-[11px] leading-6 text-muted">
              {lang === "hi"
                ? "अधिक मंदिर छायाचित्र आश्रम द्वारा उपलब्ध कराए जाने पर जोड़े जाएँगे।"
                : "More temple photographs will be added as they are made available by the Ashram."}
            </p>
          </div>
        </section>
      )}

      {/* Photo Gallery */}
      {lightboxItems.length > 0 && (
        <section id="gallery" className="border-y border-line/80 bg-cream-deep/40 py-14 sm:py-20">
          <div className="container-shell">
            <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-saffron-deep">
                  {templesPage.galleryHeading[lang]}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                  {lang === "hi"
                    ? "मंदिरों की दिव्य झलकियाँ"
                    : "Divine glimpses of the temples"}
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
                {lightboxItems.length} {lang === "hi" ? "छायाचित्र" : "photographs"}
              </span>
            </div>

            <GalleryGrid lang={lang} items={lightboxItems} />
          </div>
        </section>
      )}

      {/* Darshan & Aarti Info */}
      <section id="darshan-aarti" className="border-b border-line/80 bg-maroon-deep py-14 text-cream sm:py-20">
        <div className="container-shell">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-cream/10 pb-7">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-gold-light">
                {lang === "hi" ? "पवित्र जानकारी" : "Sacred information"}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-cream sm:text-3xl">
                {lang === "hi"
                  ? "दर्शन एवं आरती की जानकारी"
                  : "Darshan and Aarti information"}
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <InfoCard
              title={templesPage.darshanTitle[lang]}
              value={mainTemple?.details?.darshan?.[lang] ?? templesPage.darshanValue[lang]}
              icon={<CalendarClock className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
            />
            <InfoCard
              title={templesPage.aartiTitle[lang]}
              value={mainTemple?.details?.aarti?.[lang] ?? templesPage.aartiValue[lang]}
              icon={<Bell className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
            />
          </div>

          <p className="mt-9 text-center text-[11px] leading-6 text-cream/60">
            {lang === "hi"
              ? "उत्सवों एवं विशेष अवसरों पर तिथियों की पुष्टि के लिए कृपया आश्रम से संपर्क करें।"
              : "Please contact the Ashram to confirm dates for festivals and special occasions."}
          </p>
        </div>
      </section>

      {/* Spiritual Message */}
      <section id="spiritual-message" className="relative overflow-hidden bg-cream py-16 sm:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.5] [background:repeating-conic-gradient(from_0deg_at_86%_22%,rgba(214,166,79,0.10)_0deg_1deg,transparent_1deg_9deg)] [mask-image:radial-gradient(circle_at_86%_22%,black,transparent_55%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-gold/15"
          aria-hidden="true"
        />
        <div className="container-shell relative text-center">
          <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-saffron-deep">
            {templesPage.spiritualHeading[lang]}
          </span>
          <h2 className="mx-auto mt-4 max-w-3xl font-heading text-2xl font-semibold tracking-tight text-maroon sm:text-4xl">
            {templesPage.spiritualHeading[lang]}
          </h2>
          <p className="mx-auto mt-6 max-w-3xl text-[14px] leading-8 text-muted sm:text-lg">
            {templesPage.spiritualText[lang]}
          </p>
          <div className="mt-10 flex items-center justify-center gap-2">
            <span className="text-2xl text-gold-dark" aria-hidden="true">ॐ</span>
            <span className="h-px w-16 bg-gold/30" aria-hidden="true" />
            <span className="text-2xl text-gold-dark" aria-hidden="true">ॐ</span>
          </div>
        </div>
      </section>

      {/* Contact & Location */}
      <section id="contact-location" className="py-14 sm:py-20">
        <div className="container-shell">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-7">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-saffron-deep">
                {templesPage.contactHeading[lang]}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi" ? "आश्रम से संपर्क करें" : "Contact the Ashram"}
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <ContactItem
              lang={lang}
              icon={<Phone className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              label={lang === "hi" ? "फोन" : "Phone"}
              value={siteSettings.phone}
              href={`tel:${siteSettings.phoneHref}`}
              ariaLabel={ui.common.callNow[lang]}
            />
            <ContactItem
              lang={lang}
              icon={<Mail className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              label={lang === "hi" ? "ईमेल" : "Email"}
              value={siteSettings.email}
              href={`mailto:${siteSettings.email}`}
              ariaLabel={ui.common.emailUs[lang]}
            />
            <ContactItem
              lang={lang}
              icon={<MapPin className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              label={lang === "hi" ? "स्थान" : "Location"}
              value={siteSettings.address[lang]}
              href={mapsLink(siteSettings)}
              ariaLabel={ui.common.directions[lang]}
            />
          </div>

          <div className="mt-11 flex items-center justify-center">
            <Link
              href={localizedPath(lang)}
              className="inline-flex items-center gap-2 rounded-full border border-maroon bg-maroon px-6 py-2.5 text-[12px] font-medium text-cream transition-colors hover:border-maroon-deep hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              {templesPage.backToHome[lang]}
            </Link>
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

function InfoCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: ReactElement;
}) {
  return (
    <div className="rounded-3xl border border-cream/15 bg-cream/[0.05] p-6 text-center sm:p-8">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold-light">
        {icon}
      </div>
      <p className="text-[9px] uppercase tracking-[0.2em] text-cream/55">
        {title}
      </p>
      <p className="mt-2 font-heading text-xl font-semibold leading-snug text-cream sm:text-2xl">
        {value}
      </p>
    </div>
  );
}

function ContactItem({
  icon,
  label,
  value,
  href,
  ariaLabel,
}: {
  lang: Lang;
  icon: ReactElement;
  label: string;
  value: string;
  href: string;
  ariaLabel: string;
}) {
  return (
    <a
      href={href}
      className="group rounded-3xl border border-line bg-cream-light p-5 text-left transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      aria-label={ariaLabel}
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-cream text-gold-dark transition-colors group-hover:border-gold/50 group-hover:bg-gold/10">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-[9px] uppercase tracking-[0.2em] text-muted/70">
            {label}
          </p>
          <p className="mt-1.5 break-words text-[13px] leading-6 text-maroon">
            {value}
          </p>
        </div>
      </div>
    </a>
  );
}

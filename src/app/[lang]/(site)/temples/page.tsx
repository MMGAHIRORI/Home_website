import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  CalendarClock,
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
import {
  mainTemple,
  otherTemples,
  temples,
  templesPage,
} from "@/content/temples";
import { localizedPath, mapsLink, settings, siteUrl } from "@/lib/site";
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
    image: "/images/aarti-detail.webp",
  });
}

export default async function TemplesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);

  const templeSchema = {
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
    telephone: settings.phoneHref,
  };

  const lightboxItems = temples.filter((t) => Boolean(t.image)).map((t) => ({
    id: t.slug,
    category: "ashram" as const,
    src: t.image!,
    width: 700,
    height: 1120,
    alt: { hi: t.name.hi, en: t.englishName },
    caption: {
      hi: `${t.name.hi} — ${t.category.hi}`,
      en: `${t.englishName} — ${t.category.en}`,
    },
  }));

  return (
    <>
      <JsonLd data={templeSchema} />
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

      {/* Featured Main Temple */}
      <section id="main-temple" className="py-14 sm:py-20 border-b border-line/80">
        <div className="container-shell">
          <div className="lg:grid lg:cols-[1.25fr_1fr] lg:gap-10 lg:items-start">
            <div className="relative overflow-hidden rounded-3xl border border-line bg-cream-light shadow-soft aspect-[4/5] sm:aspect-auto lg:aspect-[1/1.25]">
              {mainTemple.image ? (
                <Image
                  src={mainTemple.image}
                  alt={mainTemple.imageAlt?.[lang] ?? mainTemple.name[lang]}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="h-full w-full object-cover object-center"
                  priority
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-center p-12">
                  <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-gold/30 bg-cream-light text-gold-dark">
                    <span className="text-4xl" aria-hidden="true">ॐ</span>
                  </div>
                  <p className="text-[11px] leading-6 text-muted/70 max-w-md">
                    {ui.common.photoComingSoon[lang]}
                  </p>
                </div>
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-maroon-deep/70 via-transparent to-transparent opacity-85" />
              <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-gold bg-gold px-3 py-1.5 text-[10px] font-semibold text-maroon-deep">
                {templesPage.featuredLabel[lang]}
              </span>
            </div>

            <div className="mt-8 sm:mt-0 lg:mt-0 lg:pl-10 space-y-6">
              <h2 className="font-heading text-3xl font-semibold text-maroon tracking-tight sm:text-4xl">
                {mainTemple.name[lang]}
              </h2>
              <p className="text-[12px] uppercase tracking-[0.24em] text-saffron-deep font-medium">
                {mainTemple.englishName}
              </p>
              <p className="mt-3 text-[14px] leading-7 text-muted sm:text-lg">
                {mainTemple.description[lang]}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-line bg-cream-light p-4 text-center">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted/70">
                    {lang === "hi" ? "दर्शन समय" : "Darshan Timings"}
                  </p>
                  <p className="mt-1.5 text-[14px] font-semibold text-maroon">
                    {mainTemple.details?.darshan?.[lang] ?? templesPage.darshanValue[lang]}
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-cream-light p-4 text-center">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-muted/70">
                    {lang === "hi" ? "संध्या आरती" : "Evening Aarti"}
                  </p>
                  <p className="mt-1.5 text-[14px] font-semibold text-maroon">
                    {mainTemple.details?.aarti?.[lang] ?? templesPage.aartiValue[lang]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <p className="text-[12px] leading-6 text-muted">
                  {settings.address[lang]}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All Temples Grid */}
      <section id="all-temples" className="py-14 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-8 mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-saffron-deep font-medium">
                {templesPage.templesHeading[lang]}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi"
                  ? "आश्रम परिसर में स्थित आठ पावन मंदिर"
                  : "Eight Sacred Temples within the Ashram Campus"}
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
              <Info className="h-3 w-3 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {temples.length} {lang === "hi" ? "मंदिर" : "temples"}
            </span>
          </div>

          <div className="grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
            {otherTemples.map((temple) => (
              <TempleCard key={temple.slug} lang={lang} temple={temple} />
            ))}
          </div>

          <p className="mt-10 text-center text-[11px] leading-6 text-muted">
            {lang === "hi"
              ? "अधिक मंदिर छायाचित्र आश्रम द्वारा उपलब्ध कराए जाने पर जोड़े जाएँगे।"
              : "More temple photographs will be added as they are made available by the Ashram."}
          </p>
        </div>
      </section>

      {/* Photo Gallery */}
      {lightboxItems.length > 0 && (
        <section id="gallery" className="border-y border-line/80 bg-cream-deep/40 py-14 sm:py-20">
          <div className="container-shell">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-8 mb-10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-saffron-deep font-medium">
                  {templesPage.galleryHeading[lang]}
                </p>
                <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                  {templesPage.galleryHeading[lang]}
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
      <section id="darshan-aarti" className="py-14 sm:py-20 border-b border-line/80 bg-maroon-deep text-cream">
        <div className="container-shell">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-8 mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-gold-light font-medium">
                {lang === "hi" ? "पवित्र जानकारी" : "Sacred Information"}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-cream sm:text-3xl">
                {lang === "hi"
                  ? "दर्शन एवं आरती की जानकारी"
                  : "Darshan and Aarti Information"}
              </h2>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <InfoCard
              lang={lang}
              title={templesPage.darshanTitle[lang]}
              value={templesPage.darshanValue[lang]}
              icon={<CalendarClock className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              iconBg="bg-gold/10"
              iconColor="text-gold-light"
            />
            <InfoCard
              lang={lang}
              title={templesPage.aartiTitle[lang]}
              value={templesPage.aartiValue[lang]}
              icon={<Bell className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              iconBg="bg-gold/10"
              iconColor="text-gold-light"
            />
          </div>

          <p className="mt-10 text-center text-[11px] leading-6 text-cream/60">
            {lang === "hi"
              ? "उत्सवों एवं विशेष अवसरों पर तिथियों की पुष्टि के लिए कृपया आश्रम से संपर्क करें।"
              : "Please contact the Ashram to confirm dates for festivals and special occasions."}
          </p>
        </div>
      </section>

      {/* Spiritual Message */}
      <section id="spiritual-message" className="py-16 sm:py-24 relative overflow-hidden bg-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.5] [background:repeating-conic-gradient(from_0deg_at_86%_22%,rgba(214,166,79,0.10)_0deg_1deg,transparent_1deg_9deg)] [mask-image:radial-gradient(circle_at_86%_22%,black,transparent_55%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-gold/15"
          aria-hidden="true"
        />
        <div className="container-shell relative text-center">
          <span className="text-[10px] uppercase tracking-[0.24em] text-saffron-deep font-medium">
            {templesPage.spiritualHeading[lang]}
          </span>
          <h2 className="mt-4 font-heading text-2xl font-semibold text-maroon sm:text-4xl tracking-tight">
            {templesPage.spiritualHeading[lang]}
          </h2>
          <p className="mt-6 mx-auto max-w-3xl text-[14px] leading-8 text-muted sm:text-lg">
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
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-8 mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-saffron-deep font-medium">
                {templesPage.contactHeading[lang]}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi"
                  ? "आश्रम से संपर्क करें"
                  : "Contact the Ashram"}
              </h2>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <ContactItem
              lang={lang}
              icon={<Phone className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              label={lang === "hi" ? "फोन" : "Phone"}
              value={settings.phone}
              href={`tel:${settings.phoneHref}`}
              ariaLabel={ui.common.callNow[lang]}
            />
            <ContactItem
              lang={lang}
              icon={<Mail className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              label={lang === "hi" ? "ईमेल" : "Email"}
              value={settings.email}
              href={`mailto:${settings.email}`}
              ariaLabel={ui.common.emailUs[lang]}
            />
            <ContactItem
              lang={lang}
              icon={<MapPin className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />}
              label={lang === "hi" ? "स्थान" : "Location"}
              value={settings.address[lang]}
              href={mapsLink()}
              ariaLabel={ui.common.directions[lang]}
            />
          </div>

          <div className="mt-12 flex items-center justify-center">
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
  lang,
  title,
  value,
  icon,
  iconBg,
  iconColor,
}: {
  lang: Lang;
  title: string;
  value: string;
  icon: ReactElement;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="rounded-3xl border border-line/40 bg-cream/[0.25] p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl {iconBg} mb-3">
        {icon}
      </div>
      <p className="text-[10px] uppercase tracking-[0.2em] text-cream/60 mb-1">
        {title}
      </p>
      <p className="text-2xl font-heading font-semibold text-cream sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

function ContactItem({
  lang,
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
      className="rounded-3xl border border-line bg-cream-light p-5 text-left transition-colors hover:border-gold hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
      aria-label={ariaLabel}
    >
      <div className="flex items-start gap-3">
        <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-cream text-gold-dark">
          {icon}
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted/70">
            {label}
          </p>
          <p className="mt-1 text-[13px] leading-6 text-maroon">{value}</p>
        </div>
      </div>
    </a>
  );
}

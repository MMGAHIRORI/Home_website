import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Flame,
  HeartHandshake,
  MapPin,
  Play,
  Quote,
} from "lucide-react";

import { ButtonLink } from "@/components/ButtonLink";
import { EventCard } from "@/components/EventCard";
import { GalleryGrid } from "@/components/GalleryGrid";
import { JsonLd } from "@/components/JsonLd";
import { NewsCard } from "@/components/NewsCard";
import { Ornament } from "@/components/Ornament";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceCard } from "@/components/ServiceCard";
import { VisitCta } from "@/components/VisitCta";
import {
  getEvents,
  getGalleryItems,
  getHomePage,
  getMahantProfiles,
  getNews,
} from "@/lib/content-fetch";
import { services } from "@/content/services";
import {
  ashram,
  localizedPath,
  mahantProfilePath,
  siteUrl,
} from "@/lib/site";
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
    path: "/",
    title:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम, अहिरोरी — आध्यात्मिक शांति एवं सनातन परंपरा"
        : "Maharshi Mangal Giri Ashram, Ahirori — Spiritual Peace & Sanatan Tradition",
    description:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम, अहिरोरी (हरदोई) की आधिकारिक वेबसाइट। दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव, भंडारा एवं सेवा के लिए आश्रम से जुड़ें।"
        : "The official website of Maharshi Mangal Giri Ashram, Ahirori (Hardoi). Connect with the Ashram for darshan, puja, yagya, Shivpuran Katha, festivals, bhandara and seva.",
  });
}

const pillarIcons = {
  flame: Flame,
  book: BookOpen,
  heart: HeartHandshake,
};

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const [
    homePageData,
    featuredEventsRaw,
    featuredNewsRaw,
    homeGalleryRaw,
    mahantProfiles,
  ] = await Promise.all([
    getHomePage(lang),
    getEvents(lang),
    getNews(lang),
    getGalleryItems(lang),
    getMahantProfiles(),
  ]);

  const featuredEvents = featuredEventsRaw
    .filter((event) => event.status === "upcoming")
    .slice(0, 3);
  const featuredNews = featuredNewsRaw.slice(0, 3);
  const homeGallery = homeGalleryRaw
    .filter((item) => item.category !== "festivals")
    .slice(0, 3);
  const featuredServices = services.filter((service) =>
    ["darshan", "puja", "yagya", "shivpuran-katha", "festivals", "bhandara"].includes(
      service.slug,
    ),
  );

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/#homepage-${lang}`,
    url: `${siteUrl}/${lang}`,
    name: `${ashram.name[lang]} — ${ashram.tagline[lang]}`,
    description: homePageData.subtitle[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#ashram` },
  };

  return (
    <>
      <JsonLd data={webPageSchema} />

      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden border-b border-line/80 bg-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.55] [background:repeating-conic-gradient(from_0deg_at_86%_22%,rgba(214,166,79,0.13)_0deg_1deg,transparent_1deg_9deg)] [mask-image:radial-gradient(circle_at_86%_22%,black,transparent_46%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-44 -top-44 h-[38rem] w-[38rem] rounded-full border border-gold/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[27rem] w-[27rem] rounded-full border border-gold/15"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-y-0 left-[4%] hidden w-px bg-gradient-to-b from-transparent via-gold/30 to-transparent lg:block" aria-hidden="true" />

        <div className="container-shell relative grid items-center gap-14 pb-14 pt-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:pb-24 lg:pt-20">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-saffron-deep">
                <MapPin className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                {homePageData.eyebrow[lang]}
              </span>
              <span className="text-[11px] font-medium tracking-[0.12em] text-gold-dark">
                {homePageData.sanskrit[lang]}
              </span>
            </div>

            <h1 className="mt-7 max-w-3xl text-balance font-heading text-display-md font-semibold tracking-tight text-maroon sm:text-display-lg">
              {homePageData.title[lang]}
            </h1>

            <p className="mt-6 max-w-2xl text-[15px] leading-8 text-muted sm:text-base">
              {homePageData.subtitle[lang]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink
                href={
                  /^https?:\/\//i.test(homePageData.primaryCtaHref)
                    ? homePageData.primaryCtaHref
                    : localizedPath(lang, homePageData.primaryCtaHref)
                }
                external={/^https?:\/\//i.test(homePageData.primaryCtaHref)}
                size="lg"
                className="min-w-[9.5rem]"
              >
                {homePageData.primaryCta[lang]}
              </ButtonLink>
              <ButtonLink
                href={localizedPath(lang, "/about")}
                variant="secondary"
                size="lg"
                showArrow={false}
              >
                {homePageData.secondaryCta[lang]}
              </ButtonLink>
              <Link
                href={
                  /^https?:\/\//i.test(homePageData.tertiaryCtaHref)
                    ? homePageData.tertiaryCtaHref
                    : localizedPath(
                        lang,
                        homePageData.tertiaryCtaHref.startsWith("/")
                          ? homePageData.tertiaryCtaHref
                          : "/contact",
                      )
                }
                className="group inline-flex min-h-12 items-center gap-2 px-2 text-[13px] font-medium text-maroon transition-colors hover:text-saffron-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-4"
              >
                {homePageData.tertiaryCta[lang]}
                <ArrowRight className="h-4 w-4 text-gold-dark transition-transform group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-12 grid max-w-2xl grid-cols-1 gap-0 border-y border-line/80 sm:grid-cols-3">
              {homePageData.pillars.map((pillar, index) => {
                const Icon = pillarIcons[pillar.icon];
                return (
                  <div
                    key={pillar.title.en}
                    className={`flex items-start gap-3 py-4 sm:px-4 ${
                      index > 0 ? "border-t border-line/70 sm:border-l sm:border-t-0" : ""
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-maroon">{pillar.title[lang]}</p>
                      <p className="mt-1 text-[10px] leading-5 text-muted">{pillar.text[lang]}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-muted/70">
              <span className="h-px w-8 bg-gold/60" aria-hidden="true" />
              {homePageData.scrollHint[lang]}
              <ChevronDown className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[25rem] pb-4 sm:max-w-[28rem] lg:mr-4 lg:max-w-[30rem]">
            <div
              className="absolute -inset-4 arch-outline border border-gold/35 sm:-inset-6"
              aria-hidden="true"
            />
            <div
              className="absolute -right-2 top-8 hidden h-24 w-px bg-gradient-to-b from-transparent via-gold/70 to-transparent sm:block"
              aria-hidden="true"
            />
            <div className="temple-arch relative overflow-hidden border-[6px] border-cream-light bg-cream-deep shadow-soft ring-1 ring-gold/40">
              <div className="relative aspect-[4/5]">
                <Image
                  src={homePageData.heroImage}
                  alt={homePageData.portraitAlt[lang] ?? (lang === "hi" ? "श्री बाबा भूतनाथ दरबार का पवित्र मंदिर" : "Shri Baba Bhuthnath Darbar — Sacred Temple")}
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 30rem"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/85 via-maroon-deep/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <p className="text-[9px] font-medium uppercase tracking-[0.24em] text-gold-light">
                    {homePageData.portraitLabel[lang] ?? (lang === "hi" ? "मुख्य मंदिर" : "Main Temple")}
                  </p>
                  <p className="mt-2 font-heading text-[20px] font-semibold leading-snug text-cream sm:text-[24px]">
                    {homePageData.portraitCaption[lang] ?? (lang === "hi" ? "श्री बाबा भूतनाथ दरबार" : "Shri Baba Bhuthnath Darbar")}
                  </p>
                  <span className="mt-4 flex items-center gap-2 text-[10px] text-cream/60">
                    <span className="h-px w-7 bg-gold/70" aria-hidden="true" />
                    {lang === "hi" ? "अहिरोरी, हरदोई" : "Ahirori, Hardoi"}
                  </span>
                </div>
              </div>
            </div>

            <div className="absolute -left-3 top-10 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-cream/95 text-maroon shadow-card backdrop-blur-sm sm:-left-6 sm:h-20 sm:w-20">
              <span className="font-heading text-2xl sm:text-3xl" aria-hidden="true">ॐ</span>
              <span className="absolute inset-1 rounded-full border border-gold/30" aria-hidden="true" />
            </div>

            <div className="absolute -right-2 bottom-10 hidden rotate-90 text-[9px] uppercase tracking-[0.34em] text-gold-dark/75 sm:block">
              {lang === "hi" ? "सनातन • श्रद्धा • सेवा" : "Sanatan • Faith • Seva"}
            </div>
          </div>
        </div>
      </section>

      {/* ============ LIVE KATHA ============ */}
      {homePageData.liveKatha.isLive && (
        <section
          className="relative overflow-hidden border-b border-line/80 bg-cream py-16 sm:py-24"
          id="live-katha"
        >
          <div className="container-shell relative">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-saffron-deep">
                  <Play className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                  {homePageData.liveKatha.eyebrow[lang]}
                </span>
                <h2 className="mt-4 font-heading text-2xl font-semibold leading-tight text-maroon sm:text-3xl">
                  {homePageData.liveKatha.title[lang]}
                </h2>
                <p className="mt-3 max-w-2xl text-[13px] leading-7 text-muted">
                  {homePageData.liveKatha.description[lang]}
                </p>
              </div>
              {homePageData.liveKatha.image && (
                <div className="relative h-48 w-64 shrink-0 rounded-2xl overflow-hidden border border-gold/30 shadow-soft sm:h-64 sm:w-80">
                  <Image
                    src={homePageData.liveKatha.image}
                    alt={homePageData.liveKatha.imageAlt?.[lang] ?? homePageData.liveKatha.title[lang]}
                    fill
                    sizes="(max-width: 640px) 85vw, 20rem"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-maroon-deep/40" />
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {homePageData.liveKatha.ctaHref && (
                <ButtonLink
                  href={
                    /^https?:\/\//i.test(homePageData.liveKatha.ctaHref)
                      ? homePageData.liveKatha.ctaHref
                      : localizedPath(lang, homePageData.liveKatha.ctaHref)
                  }
                  external={/^https?:\/\//i.test(homePageData.liveKatha.ctaHref)}
                  variant="gold"
                  size="lg"
                >
                  {homePageData.liveKatha.ctaLabel[lang]}
                </ButtonLink>
              )}
              <ButtonLink
                href={localizedPath(lang, "/contact")}
                variant="secondary"
                size="lg"
                showArrow={false}
              >
                {lang === "hi" ? "संपर्क करें" : "Contact us"}
              </ButtonLink>
            </div>
          </div>
        </section>
      )}

      {/* ============ LEADERSHIP ============ */}
      <section className="relative overflow-hidden bg-maroon-deep py-16 text-cream sm:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background:radial-gradient(circle_at_20%_10%,rgba(214,166,79,0.25),transparent_35%),radial-gradient(circle_at_90%_100%,rgba(232,117,22,0.16),transparent_40%)]"
          aria-hidden="true"
        />
        <div className="container-shell relative">
          <SectionHeading
            eyebrow={homePageData.leadership.eyebrow[lang]}
            title={homePageData.leadership.title[lang]}
            description={homePageData.leadership.description[lang]}
            light
          />

          {mahantProfiles.length > 0 ? (
            <div className="mt-12 grid gap-5 lg:grid-cols-2">
              {mahantProfiles.map((profile) => {
                const href = localizedPath(lang, mahantProfilePath(profile.slug));
                const isCurrentHead = profile.slug === "spiritual-head";
                if (isCurrentHead) {
                  return (
                    <article
                      key={profile.slug}
                      className="relative overflow-hidden rounded-3xl border border-gold/25 bg-cream p-6 text-maroon shadow-soft sm:p-8"
                    >
                      <div
                        className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-gold/20"
                        aria-hidden="true"
                      />
                      <div
                        className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full border border-gold/10"
                        aria-hidden="true"
                      />
                      <div className="relative flex items-start justify-between gap-4">
                        {profile.image ? (
                          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-gold/50 bg-cream-deep shadow-sm">
                            <Image
                              src={profile.image}
                              alt={profile.portraitAlt?.[lang] ?? profile.title[lang]}
                              fill
                              sizes="64px"
                              className="object-cover object-top"
                            />
                          </span>
                        ) : (
                          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-heading text-2xl text-saffron-deep">
                            ॐ
                          </span>
                        )}
                        <span className="rounded-full border border-gold/40 px-3 py-1 text-[9px] uppercase tracking-[0.16em] text-saffron-deep">
                          {homePageData.leadership.currentLabel[lang]}
                        </span>
                      </div>
                      <h3 className="relative mt-7 font-heading text-[28px] font-semibold leading-snug text-maroon sm:text-[32px]">
                        {profile.title[lang]}
                      </h3>
                      <p className="relative mt-3 max-w-md text-[12px] leading-6 text-muted">
                        {profile.subtitle[lang]}
                      </p>
                      <div className="relative mt-7 flex flex-wrap items-center gap-4 border-t border-line pt-5">
                        <Link
                          href={href}
                          className="inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 transition-colors hover:text-saffron-deep"
                        >
                          {profile.ctaLabel?.[lang] ?? homePageData.leadership.profileLink[lang]}
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                        </Link>
                        {!profile.image && (
                          <span className="text-[10px] text-muted/70">
                            {ui.common.photoComingSoon[lang]}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={profile.slug}
                    className="group relative overflow-hidden rounded-3xl border border-cream/15 bg-cream/[0.04] p-3 sm:p-4"
                  >
                    <div className="grid gap-4 sm:grid-cols-[0.8fr_1.2fr] sm:items-center">
                      <div className="relative aspect-square overflow-hidden rounded-2xl border border-gold/20 bg-maroon">
                        {profile.image ? (
                          <Image
                            src={profile.image}
                            alt={profile.portraitAlt?.[lang] ?? profile.title[lang]}
                            fill
                            sizes="(max-width: 640px) 85vw, 18rem"
                            className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-heading text-2xl text-gold-light">
                              ॐ
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/50 to-transparent" />
                      </div>
                      <div className="px-2 pb-3 sm:px-0 sm:py-3 sm:pr-4">
                        <p className="text-[9px] uppercase tracking-[0.24em] text-gold-light">
                          {profile.slug === "mahant-ji"
                            ? homePageData.leadership.predecessorLabel[lang]
                            : lang === "hi"
                              ? "आश्रम परंपरा"
                              : "Ashram tradition"}
                        </p>
                        <h3 className="mt-2 font-heading text-[24px] font-semibold leading-snug text-cream">
                          {profile.title[lang]}
                        </h3>
                        <p className="mt-3 text-[12px] leading-6 text-cream/60">
                          {profile.subtitle[lang]}
                        </p>
                        <Link
                          href={href}
                          className="mt-5 inline-flex items-center gap-2 text-[11px] text-gold-light underline decoration-gold/40 underline-offset-4 transition-colors hover:text-cream"
                        >
                          {profile.ctaLabel?.[lang] ?? homePageData.leadership.profileLink[lang]}
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-cream/15 bg-cream/[0.04] px-6 py-10 text-center">
              <p className="text-sm text-cream/75">
                {lang === "hi"
                  ? "आध्यात्मिक नेतृत्व की जानकारी शीघ्र प्रकाशित की जाएगी।"
                  : "Spiritual leadership profiles will be published soon."}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ============ SERVICES ============ */}
      <section className="relative py-16 sm:py-24" id="services">
        <div className="container-shell">
          <SectionHeading
            eyebrow={homePageData.services.eyebrow[lang]}
            title={homePageData.services.title[lang]}
            description={homePageData.services.description[lang]}
            action={localizedPath(lang, "/services")}
            actionLabel={homePageData.services.link[lang]}
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <ServiceCard key={service.slug} lang={lang} service={service} index={index} />
            ))}
          </div>
          <div className="mt-8 flex justify-center sm:hidden">
            <ButtonLink href={localizedPath(lang, "/services")} variant="secondary">
              {homePageData.services.link[lang]}
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* ============ EVENTS ============ */}
      <section className="relative overflow-hidden border-b border-line/80 bg-cream-deep/45 py-16 sm:py-24" id="events">
        <div className="container-shell">
          <SectionHeading
            eyebrow={homePageData.events.eyebrow[lang]}
            title={homePageData.events.title[lang]}
            description={homePageData.events.description[lang]}
            action={localizedPath(lang, "/events")}
            actionLabel={homePageData.events.link[lang]}
          />
          {featuredEvents.length > 0 ? (
            <div className="mt-12 grid gap-4 lg:grid-cols-3">
              {featuredEvents.map((event, index) => (
                <EventCard key={event.slug} lang={lang} event={event} featured={index === 0} />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-3xl border border-dashed border-gold/40 bg-cream px-6 py-10 text-center">
              <p className="text-sm text-muted">
                {lang === "hi"
                  ? "आगामी कार्यक्रमों की पुष्ट सूचना शीघ्र प्रकाशित की जाएगी।"
                  : "Confirmed information about upcoming programmes will be published soon."}
              </p>
            </div>
          )}
          <p className="mt-7 flex items-center gap-2 text-[11px] text-muted/80">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
            {ui.common.noFakeContent[lang]}
          </p>
        </div>
      </section>

      {/* ============ GALLERY ============ */}
      <section className="py-16 sm:py-24" id="gallery">
        <div className="container-shell">
          <SectionHeading
            eyebrow={homePageData.gallery.eyebrow[lang]}
            title={homePageData.gallery.title[lang]}
            description={homePageData.gallery.description[lang]}
            action={localizedPath(lang, "/gallery")}
            actionLabel={homePageData.gallery.link[lang]}
          />
          <div className="mt-12">
            <GalleryGrid lang={lang} items={homeGallery} preview limit={3} />
          </div>
        </div>
      </section>

      {/* ============ NEWS ============ */}
      <section className="border-y border-line/80 bg-cream-deep/45 py-16 sm:py-24" id="news">
        <div className="container-shell">
          <SectionHeading
            eyebrow={homePageData.news.eyebrow[lang]}
            title={homePageData.news.title[lang]}
            description={homePageData.news.description[lang]}
            action={localizedPath(lang, "/news")}
            actionLabel={homePageData.news.link[lang]}
          />
          {featuredNews.length > 0 ? (
            <div className="mt-12 grid gap-4 lg:grid-cols-3">
              {featuredNews.map((item, index) => (
                <NewsCard key={item.slug} lang={lang} item={item} featured={index === 0} />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-3xl border border-dashed border-gold/40 bg-cream px-6 py-10 text-center">
              <p className="text-sm text-muted">
                {lang === "hi"
                  ? "नवीनतम सूचनाएँ शीघ्र प्रकाशित की जाएँगी।"
                  : "Latest announcements will be published soon."}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ============ SEVA ============ */}
      <section className="relative overflow-hidden bg-maroon-deep py-16 text-cream sm:py-24" id="seva">
        <div className="absolute inset-y-0 right-0 hidden w-[48%] lg:block" aria-hidden="true">
          <Image
            src={homePageData.seva.image}
            alt=""
            fill
            sizes="48vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-maroon-deep via-maroon-deep/70 to-maroon-deep/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep via-transparent to-maroon-deep/40" />
        </div>
        <div className="container-shell relative">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-gold/60" aria-hidden="true" />
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-gold-light">
                {homePageData.seva.eyebrow[lang]}
              </p>
            </div>
            <h2 className="mt-5 text-balance font-heading text-3xl font-semibold leading-tight text-cream sm:text-4xl lg:text-[2.8rem]">
              {homePageData.seva.title[lang]}
            </h2>
            <p className="mt-5 max-w-xl text-[14px] leading-8 text-cream/65">
              {homePageData.seva.description[lang]}
            </p>
            <ul className="mt-7 space-y-3">
              {homePageData.seva.bullets[lang].map((item) => (
                <li key={item} className="flex items-start gap-3 text-[12px] leading-6 text-cream/70">
                  <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold-light">
                    <Check className="h-2.5 w-2.5" strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                href={
                  /^https?:\/\//i.test(homePageData.seva.primaryCtaHref)
                    ? homePageData.seva.primaryCtaHref
                    : localizedPath(lang, homePageData.seva.primaryCtaHref)
                }
                external={/^https?:\/\//i.test(homePageData.seva.primaryCtaHref)}
                variant="gold"
              >
                {homePageData.seva.primaryCta[lang]}
              </ButtonLink>
              <ButtonLink href={localizedPath(lang, "/contact")} variant="light" showArrow={false}>
                {homePageData.seva.secondaryCta[lang]}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* ============ QUOTE ============ */}
      <section className="relative overflow-hidden border-t border-gold/20 bg-maroon py-16 text-cream sm:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-20 [background:repeating-conic-gradient(from_0deg_at_50%_120%,rgba(255,248,234,0.22)_0deg_1deg,transparent_1deg_8deg)]"
          aria-hidden="true"
        />
        <div className="container-shell relative text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-cream/30 bg-cream/10 font-heading text-2xl text-gold-light">
            ॐ
          </span>
          <blockquote className="mx-auto mt-6 max-w-4xl">
            <p className="text-balance font-heading text-[clamp(1.5rem,3.5vw,2.5rem)] font-medium leading-[1.5] text-cream">
              {homePageData.quote.sanskrit}
            </p>
            <p className="mt-3 text-[10px] uppercase tracking-[0.22em] text-cream/50">
              {homePageData.quote.transliteration}
            </p>
          </blockquote>
          <Ornament light className="mx-auto mt-7 max-w-md opacity-70" />
          <p className="mx-auto mt-4 max-w-xl text-[13px] leading-7 text-cream/70">
            {homePageData.quote.translation[lang]}
          </p>
        </div>
      </section>

      {/* ============ VISIT CTA ============ */}
      <VisitCta
        lang={lang}
        title={homePageData.contact.title[lang]}
        text={homePageData.contact.description[lang]}
      />
    </>
  );
}

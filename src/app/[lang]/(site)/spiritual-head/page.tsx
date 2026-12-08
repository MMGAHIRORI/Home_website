import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Flower2,
  HandHeart,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";

import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { PortraitPlaceholder } from "@/components/PortraitPlaceholder";
import { SectionHeading } from "@/components/SectionHeading";
import { spiritualHeadPage } from "@/content/pages";
import { getMahantProfile, getSiteSettings } from "@/lib/content-fetch";
import {
  ashram,
  localizedPath,
  serviceNavigation,
  siteUrl,
} from "@/lib/site";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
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
  const profile = await getMahantProfile("spiritual-head");
  return pageMetadata({
    lang,
    path: "/spiritual-head",
    title:
      profile?.title?.[lang] ??
      (lang === "hi"
        ? "महंत दिव्यगिरि जी महाराज — वर्तमान आध्यात्मिक प्रमुख"
        : "Mahant Divyagiri Ji Maharaj — Current Spiritual Head"),
    description:
      profile?.subtitle?.[lang] ??
      (lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम, अहिरोरी के वर्तमान आध्यात्मिक प्रमुख महंत दिव्यगिरि जी महाराज का परिचय एवं मार्गदर्शन।"
        : "An introduction to Mahant Divyagiri Ji Maharaj, the current spiritual head of Maharshi Mangal Giri Ashram, Ahirori."),
    image: profile?.image,
  });
}

const serviceIcons = [Sparkles, Flower2, HandHeart];

export default async function SpiritualHeadPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const [siteSettings, profile, predecessorProfile] = await Promise.all([
    getSiteSettings(lang),
    getMahantProfile("spiritual-head"),
    getMahantProfile("mahant-ji"),
  ]);
  const pageTitle = profile?.title ?? spiritualHeadPage.title;
  const pageSubtitle = profile?.subtitle ?? spiritualHeadPage.subtitle;
  const introParagraphs = profile?.intro?.[lang]?.length
    ? profile.intro[lang]
    : spiritualHeadPage.intro[lang];

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/${lang}/spiritual-head#page`,
    url: `${siteUrl}/${lang}/spiritual-head`,
    name: pageTitle[lang],
    description: pageSubtitle[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: {
      "@type": "Person",
      name: pageTitle[lang],
      jobTitle:
        lang === "hi" ? "आश्रम के आध्यात्मिक प्रमुख" : "Spiritual head of the Ashram",
      affiliation: { "@id": `${siteUrl}/#ashram` },
      ...(profile?.image ? { image: absoluteUrl(profile.image) } : {}),
    },
  };

  return (
    <>
      <JsonLd data={pageSchema} />
      <PageHero
        lang={lang}
        eyebrow={spiritualHeadPage.eyebrow[lang]}
        title={pageTitle[lang]}
        description={pageSubtitle[lang]}
        breadcrumbs={[
          {
            label: { hi: "आध्यात्मिक परंपरा", en: "Spiritual tradition" },
            href: "/mahant-ji",
          },
          {
            label: {
              hi: "महंत दिव्यगिरि जी",
              en: "Mahant Divyagiri Ji",
            },
          },
        ]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <div className="relative order-2 lg:order-1">
            <div
              className="absolute -inset-4 arch-outline border border-gold/30"
              aria-hidden="true"
            />
            <div className="temple-arch relative overflow-hidden border-[6px] border-cream-light bg-cream-deep shadow-soft ring-1 ring-gold/40">
              {profile?.image ? (
                <div className="relative aspect-[4/5]">
                  <Image
                    src={profile.image}
                    alt={
                      profile.portraitAlt?.[lang] ?? spiritualHeadPage.title[lang]
                    }
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 34rem"
                    className="object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/80 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <p className="text-[9px] uppercase tracking-[0.24em] text-gold-light">
                      {lang === "hi" ? "वर्तमान आध्यात्मिक प्रमुख" : "Current spiritual head"}
                    </p>
                    <p className="mt-2 font-heading text-[22px] font-semibold leading-snug text-cream">
                      {pageTitle[lang]}
                    </p>
                  </div>
                </div>
              ) : (
                <PortraitPlaceholder
                  lang={lang}
                  title={spiritualHeadPage.portraitPlaceholderTitle[lang]}
                  text={spiritualHeadPage.portraitPlaceholderText[lang]}
                  className="min-h-[30rem] rounded-none border-0 sm:min-h-[34rem]"
                />
              )}
            </div>
            {!profile?.image && (
              <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-gold/35 bg-cream px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-gold-dark shadow-card">
                <Sparkles className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                {ui.common.photoComingSoon[lang]}
              </div>
            )}
          </div>

          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow={lang === "hi" ? "मार्गदर्शन" : "Guidance"}
              title={
                lang === "hi"
                  ? "आश्रम परंपरा का वर्तमान नेतृत्व"
                  : "The present leadership of the Ashram tradition"
              }
            />
            <div className="prose-ashram mt-7">
              {introParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-9 grid gap-4">
              <article className="rounded-2xl border border-line bg-cream-light p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 text-saffron-deep">
                    <HandHeart className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-heading text-lg font-semibold text-maroon">
                      {spiritualHeadPage.roleTitle[lang]}
                    </h2>
                    <p className="mt-2 text-[12px] leading-7 text-muted">
                      {spiritualHeadPage.roleText[lang]}
                    </p>
                  </div>
                </div>
              </article>

              <article className="rounded-2xl border border-line bg-cream-light p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 text-saffron-deep">
                    <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-heading text-lg font-semibold text-maroon">
                      {spiritualHeadPage.messageTitle[lang]}
                    </h2>
                    <p className="mt-2 text-[12px] leading-7 text-muted">
                      {spiritualHeadPage.messageText[lang]}
                    </p>
                  </div>
                </div>
              </article>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={localizedPath(lang, "/contact")}>
                {spiritualHeadPage.cta[lang]}
              </ButtonLink>
              <ButtonLink
                href={`tel:${siteSettings.phoneHref}`}
                variant="secondary"
                showArrow={false}
              >
                <Phone className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                {siteSettings.phone}
              </ButtonLink>
            </div>
            <p className="mt-4 text-[10px] leading-5 text-muted/75">
              {lang === "hi"
                ? "आश्रम द्वारा सत्यापित जानकारी एवं आधिकारिक छायाचित्र उपलब्ध होने पर यह पृष्ठ अद्यतन किया जाएगा।"
                : "This page will be updated when verified information and an official photograph are provided by the Ashram."}
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow={lang === "hi" ? "सेवा एवं मार्गदर्शन" : "Seva & guidance"}
            title={spiritualHeadPage.servicesTitle[lang]}
          />
          <p className="mt-5 max-w-2xl text-[14px] leading-8 text-muted">
            {spiritualHeadPage.servicesText[lang]}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {serviceNavigation.map((service, index) => {
              const Icon = serviceIcons[index % serviceIcons.length];
              return (
                <Link
                  key={service.href}
                  href={localizedPath(lang, service.href)}
                  className="group flex items-center gap-3 rounded-2xl border border-line bg-cream-light p-4 transition-colors hover:border-gold hover:bg-cream"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/35 text-gold-dark">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="text-[12px] font-medium text-maroon">
                    {service.label[lang]}
                  </span>
                  <ArrowRight
                    className="ml-auto h-3.5 w-3.5 text-gold-dark transition-transform group-hover:translate-x-0.5"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-maroon-deep p-7 text-cream shadow-soft sm:p-10">
            <div
              className="pointer-events-none absolute inset-0 opacity-20 [background:repeating-conic-gradient(from_0deg_at_10%_10%,rgba(214,166,79,0.3)_0deg_1deg,transparent_1deg_9deg)]"
              aria-hidden="true"
            />
            <div className="relative grid gap-8 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-gold-light">
                  {lang === "hi" ? "आश्रम की परंपरा" : "The Ashram tradition"}
                </p>
                <h2 className="mt-3 font-heading text-2xl font-semibold leading-snug text-cream sm:text-3xl">
                  {predecessorProfile?.title?.[lang] ?? spiritualHeadPage.predecessorTitle[lang]}
                </h2>
                <p className="mt-3 max-w-lg text-[12px] leading-6 text-cream/60">
                  {predecessorProfile?.subtitle?.[lang] ?? spiritualHeadPage.predecessorText[lang]}
                </p>
              </div>
              <Link
                href={localizedPath(lang, "/mahant-ji")}
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-3 text-[11px] font-medium text-gold-light transition-colors hover:bg-gold hover:text-maroon-deep"
              >
                {lang === "hi" ? "स्मरण पृष्ठ देखें" : "View remembrance page"}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              {
                hi: "दर्शन एवं पूजा",
                en: "Darshan and puja",
              },
              {
                hi: "कथा, यज्ञ एवं उत्सव",
                en: "Katha, yagya and festivals",
              },
              {
                hi: "भंडारा एवं सेवा",
                en: "Bhandara and seva",
              },
            ].map((item) => (
              <div
                key={item.en}
                className="flex items-center gap-2.5 rounded-xl border border-line/80 bg-cream-light px-4 py-3"
              >
                <Check className="h-3.5 w-3.5 text-gold-dark" strokeWidth={2} aria-hidden="true" />
                <span className="text-[11px] text-muted">{item[lang]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

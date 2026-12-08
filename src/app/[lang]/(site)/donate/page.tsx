import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DonationHub } from "@/components/donate/DonationHub";
import { JsonLd } from "@/components/JsonLd";
import { SectionHeading } from "@/components/SectionHeading";
import { VisitCta } from "@/components/VisitCta";
import { donatePage } from "@/content/pages";
import { getDonations, getSiteSettings } from "@/lib/content-fetch";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { ashram, localizedPath, mapsLink, siteUrl } from "@/lib/site";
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
    path: "/donate",
    title: donatePage.title[lang],
    description: donatePage.description[lang],
    image: "/images/aarti-detail.webp",
  });
}

export default async function DonatePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const siteSettings = await getSiteSettings(lang);
  const sevaPurposes = await getDonations(lang);

  const donateSchema = {
    "@context": "https://schema.org",
    "@type": "HinduTemple",
    "@id": `${siteUrl}/${lang}/donate#donation`,
    name: ashram.name[lang],
    alternateName: ashram.name[lang === "hi" ? "en" : "hi"],
    description: donatePage.description[lang],
    url: `${siteUrl}/${lang}/donate`,
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#ashram` },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ahirori",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    telephone: siteSettings.phoneHref,
  };

  const breadcrumbs = [
    {
      label: {
        hi: "सेवा एवं दान",
        en: "Donation",
      },
    },
  ];

  const breadcrumbSchemaItems = [
    { name: lang === "hi" ? "मुख्य पृष्ठ" : "Home", path: "/" },
    { name: breadcrumbs[0].label[lang], path: "/donate" },
  ];

  return (
    <>
      <JsonLd data={donateSchema} />
      <JsonLd data={breadcrumbSchema(lang, breadcrumbSchemaItems)} />

      {/* Centered Hero matching reference Donation layout */}
      <section className="relative overflow-hidden border-b border-line/80 bg-cream-deep/85 pb-14 pt-8 sm:pb-20 sm:pt-12">
        <div className="container-shell relative">
          <div className="flex justify-center">
            <Breadcrumbs lang={lang} items={breadcrumbs} />
          </div>

          <div className="mx-auto mt-8 max-w-3xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-maroon">
              {lang === "hi" ? "सेवा एवं दान" : "DONATION"}
            </p>
            <h1 className="mt-4 font-heading text-display-md font-semibold tracking-tight text-ink sm:text-5xl">
              {lang === "hi" ? "अपनी सेवा अर्पित करें" : "Offer Your Seva"}
            </h1>
            <p className="mt-2 font-heading text-xl text-maroon sm:text-2xl">
              {lang === "hi" ? "Offer Your Seva" : "अपनी सेवा अर्पित करें"}
            </p>
            <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-8 text-muted sm:text-base">
              {lang === "hi"
                ? "आपका प्रत्येक सहयोग भक्ति, पूजन, अन्नदान और जनकल्याण की सेवा में समर्पित होता है।"
                : "Every rupee you offer becomes an act of devotion — nurturing worship, service and love."}
            </p>

            <div className="mt-8 flex items-center justify-center gap-4" aria-hidden="true">
              <span className="h-px w-16 bg-gold/60" />
              <span className="text-sm text-gold-dark">❁</span>
              <span className="h-px w-16 bg-gold/60" />
            </div>
          </div>
        </div>
      </section>

      {/* Main Donation Hub: UPI QR + Bank Transfer + Make an Offering & Instant Receipt */}
      <section className="py-12 sm:py-16">
        <div className="container-shell">
          <DonationHub
            lang={lang}
            extraPurposes={sevaPurposes.map((purpose) => purpose.title[lang])}
          />
        </div>
      </section>

      {/* Donation purposes */}
      <section id="donation-purposes" className="border-y border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow={donatePage.purposesTitle[lang]}
            title={
              lang === "hi"
                ? "सहयोग के उद्देश्य"
                : "Purposes for Seva Support"
            }
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sevaPurposes.map((purpose) => (
              <article
                key={purpose.slug}
                className="rounded-3xl border border-line/90 bg-cream-light p-6 text-center shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-card"
              >
                {purpose.image ? (
                  <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-cream-deep">
                    <Image
                      src={purpose.image}
                      alt={purpose.title[lang]}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                      className="object-cover object-center"
                    />
                  </div>
                ) : (
                  <span className="mx-auto mb-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 font-heading text-xl text-saffron-deep">
                    ॐ
                  </span>
                )}
                {purpose.category && (
                  <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                    {purpose.category[lang]}
                  </p>
                )}
                <p className="mt-1 font-heading text-xl font-semibold text-maroon">
                  {purpose.title[lang]}
                </p>
                {purpose.description[lang].length > 0 && (
                  <p className="mt-3 text-[13px] leading-6 text-muted">
                    {purpose.description[lang][0]}
                  </p>
                )}
                <Link
                  href={localizedPath(
                    lang,
                    purpose.ctaHref.startsWith("/") ? purpose.ctaHref : "/contact",
                  )}
                  className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
                >
                  {purpose.ctaLabel[lang]}
                  <ArrowRight className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="donation-process" className="border-b border-line/80 bg-maroon-deep py-16 text-cream sm:py-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow={lang === "hi" ? "प्रक्रिया" : "Process"}
            title={donatePage.process.title[lang]}
            light
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {donatePage.process.steps[lang].map((step, index) => (
              <article
                key={step}
                className="rounded-3xl border border-cream/20 bg-cream/[0.06] p-7 text-center transition-colors duration-300 hover:border-gold/50 hover:bg-cream/[0.09]"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-gold/15 text-gold-light">
                  <span className="font-heading text-xl font-semibold" aria-hidden="true">
                    {index + 1}
                  </span>
                </div>
                <p className="text-[13.5px] leading-7 text-cream/85">{step}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Direct Ashram Contact Strip */}
      <section id="donation-contact" className="border-b border-line/80 bg-cream py-14 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow={lang === "hi" ? "संपर्क विवरण" : "Contact details"}
              title={
                lang === "hi"
                  ? "सीधे आश्रम से संपर्क करें"
                  : "Direct Ashram Contact"
              }
            />
            <div className="flex flex-wrap gap-3">
              <a
                href={mapsLink(siteSettings)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-maroon px-4 text-[12px] font-medium text-cream transition-colors hover:bg-maroon-deep"
              >
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {ui.common.directions[lang]}
              </a>
              <a
                href={`tel:${siteSettings.phoneHref}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-cream-light px-4 text-[12px] font-medium text-maroon transition-colors hover:border-gold"
              >
                <Phone className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {ui.common.callNow[lang]}
              </a>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <a
              href={`tel:${siteSettings.phoneHref}`}
              className="group flex items-center gap-4 rounded-2xl border border-line bg-cream-light p-5 shadow-soft transition-colors hover:border-gold"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                <Phone className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted">
                  {lang === "hi" ? "फोन" : "Phone"}
                </span>
                <span className="mt-1 block text-[14px] font-medium text-maroon">
                  {siteSettings.phone}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            </a>

            <a
              href={`mailto:${siteSettings.email}`}
              className="group flex items-center gap-4 rounded-2xl border border-line bg-cream-light p-5 shadow-soft transition-colors hover:border-gold"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                <Mail className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted">
                  {lang === "hi" ? "ईमेल" : "Email"}
                </span>
                <span className="mt-1 block break-all text-[13.5px] font-medium text-maroon">
                  {siteSettings.email}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            </a>

            <div className="flex items-start gap-4 rounded-2xl border border-line bg-cream-light p-5 shadow-soft">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                <MapPin className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-muted">
                  {lang === "hi" ? "स्थान" : "Location"}
                </span>
                <span className="mt-1 block text-[13px] font-medium leading-6 text-maroon">
                  {siteSettings.address[lang]}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

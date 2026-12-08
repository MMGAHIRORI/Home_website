import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SectionHeading } from "@/components/SectionHeading";
import { VisitCta } from "@/components/VisitCta";
import { DonationHub } from "@/components/donate/DonationHub";
import { donatePage } from "@/content/pages";
import { getDonations, getSiteSettings } from "@/lib/content-fetch";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { ashram, localizedPath, siteUrl } from "@/lib/site";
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
        en: "Seva & Donation",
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

      {/* Centered Hero */}
      <section className="relative overflow-hidden border-b border-line/80 bg-cream-deep/85 pb-14 pt-8 print:hidden sm:pb-20 sm:pt-12">
        <div className="container-shell relative">
          <div className="flex justify-center">
            <Breadcrumbs lang={lang} items={breadcrumbs} />
          </div>

          <div className="mx-auto mt-8 max-w-3xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-maroon">
              {donatePage.eyebrow[lang]}
            </p>
            <h1 className="mt-4 font-heading text-display-md font-semibold tracking-tight text-maroon sm:text-5xl">
              {lang === "hi" ? "अपनी सेवा अर्पित करें" : "Offer Your Seva"}
            </h1>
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
      <section className="py-12 print:py-0 sm:py-16">
        <div className="container-shell">
          <DonationHub
            lang={lang}
            extraPurposes={sevaPurposes.map((purpose) => purpose.title[lang])}
          />
        </div>
      </section>

      {/* Donation purposes */}
      <section id="donation-purposes" className="border-y border-line/80 bg-cream-deep/45 py-16 print:hidden sm:py-20">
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
                <h3 className="mt-1 font-heading text-xl font-semibold text-maroon">
                  {purpose.title[lang]}
                </h3>
                {purpose.description[lang].map((paragraph, index) => (
                  <p key={`${purpose.slug}-${index}`} className="mt-3 text-[13px] leading-6 text-muted">
                    {paragraph}
                  </p>
                ))}
                <Link
                  href={
                    /^https?:\/\//i.test(purpose.ctaHref)
                      ? purpose.ctaHref
                      : localizedPath(
                          lang,
                          purpose.ctaHref.startsWith("/") ? purpose.ctaHref : "/contact",
                        )
                  }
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
      <section id="donation-process" className="border-b border-line/80 bg-maroon-deep py-16 text-cream print:hidden sm:py-20">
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

      <div className="print:hidden">
        <VisitCta lang={lang} />
      </div>
    </>
  );
}

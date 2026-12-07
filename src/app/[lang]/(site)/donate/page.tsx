import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";

import { DonateForm } from "@/components/donate/DonateForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { VisitCta } from "@/components/VisitCta";
import { donatePage } from "@/content/pages";
import { getDonations, getSiteSettings } from "@/lib/content-fetch";
import { ashram, localizedPath, mapsLink, siteUrl } from "@/lib/site";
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

  return (
    <>
      <JsonLd data={donateSchema} />
      <PageHero
        lang={lang}
        eyebrow={donatePage.eyebrow[lang]}
        title={donatePage.title[lang]}
        description={donatePage.description[lang]}
        breadcrumbs={[
          {
            label: {
              hi: "सेवा एवं दान",
              en: "Seva & Donation",
            },
          },
        ]}
      />

      {/* Intro */}
      <section className="py-16 sm:py-24 border-b border-line/80 bg-cream-deep/45">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow={donatePage.eyebrow[lang]}
              title={donatePage.intro.title[lang]}
            />
            <div className="prose-ashram mt-7">
              {donatePage.intro.paragraphs[lang].map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-line bg-cream-light p-3 shadow-soft">
            <div className="relative overflow-hidden rounded-2xl bg-cream-deep">
              <div className="aspect-[4/5] bg-maroon-deep flex items-center justify-center">
                <span className="text-6xl text-gold/30" aria-hidden="true">ॐ</span>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-[9px] uppercase tracking-[0.2em] text-gold-light">
                  {lang === "hi" ? "सेवा एवं दान" : "Seva & Donation"}
                </p>
                <p className="mt-2 font-heading text-xl font-semibold text-cream">
                  {lang === "hi" ? "दान से पहले पुष्टि करें" : "Confirm before giving"}
                </p>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-cream text-maroon shadow-card">
              <span className="font-heading text-2xl" aria-hidden="true">ॐ</span>
            </div>
          </div>
        </div>
      </section>

      {/* Donation purposes */}
      <section id="donation-purposes" className="py-16 sm:py-24">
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
                className="rounded-3xl border border-line bg-cream-light p-6 text-center hover:shadow-soft transition-shadow duration-300"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep mx-auto mb-4">
                  <span className="text-2xl" aria-hidden="true">🕉️</span>
                </span>
                {purpose.category && (
                  <p className="text-[9px] uppercase tracking-[0.18em] text-muted/70">
                    {purpose.category[lang]}
                  </p>
                )}
                <p className="mt-1 font-heading text-xl font-semibold text-maroon">
                  {purpose.title[lang]}
                </p>
                {purpose.description[lang].length > 0 && (
                  <p className="mt-3 text-[12px] leading-6 text-muted">
                    {purpose.description[lang][0]}
                  </p>
                )}
                <Link
                  href={localizedPath(
                    lang,
                    purpose.ctaHref.startsWith("/") ? purpose.ctaHref : "/contact",
                  )}
                  className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
                >
                  {purpose.ctaLabel[lang]}
                  <ArrowRight className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
          <p className="mt-10 text-center text-[11px] leading-6 text-muted">
            {lang === "hi"
              ? "अधिक उद्देश्य आश्रम द्वारा उपलब्ध कराए जाने पर जोड़े जाएँगे।"
              : "More purposes will be added as they are made available by the Ashram."}
          </p>
        </div>
      </section>

      {/* Process */}
      <section id="donation-process" className="border-y border-line/80 bg-maroon-deep text-cream py-16 sm:py-24">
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
                className="rounded-3xl border border-cream/15 bg-cream/[0.04] p-6 text-center"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-saffron-deep mx-auto mb-4">
                  <span className="text-2xl" aria-hidden="true">
                    {index + 1}
                  </span>
                </div>
                <p className="text-[12px] leading-6 text-cream/70">{step}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Transparency */}
      <section id="donation-transparency" className="py-16 sm:py-24">
        <div className="container-shell">
          <div className="rounded-3xl border border-line bg-cream-light p-8 text-center">
            <SectionHeading
              eyebrow={lang === "hi" ? "पारदर्शिता" : "Transparency"}
              title={donatePage.transparency.title[lang]}
            />
            <p className="mt-6 max-w-2xl mx-auto text-[13px] leading-7 text-muted">
              {donatePage.transparency.text[lang]}
            </p>
          </div>
        </div>
      </section>

      {/* Contact + Form */}
      <section id="donation-contact" className="relative py-14 sm:py-20 border-b border-line/80 bg-cream">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow={lang === "hi" ? "संपर्क विवरण" : "Contact details"}
              title={
                lang === "hi"
                  ? "दान संबंधी पूछताछ"
                  : "Donation enquiries"
              }
            />
            <div className="mt-7 space-y-3">
              <a
                href={`tel:${siteSettings.phoneHref}`}
                className="group flex items-center gap-4 rounded-2xl border border-line bg-cream-light p-4 transition-colors hover:border-gold hover:bg-cream-deep/30"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                  <Phone className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-muted">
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
                className="group flex items-center gap-4 rounded-2xl border border-line bg-cream-light p-4 transition-colors hover:border-gold hover:bg-cream-deep/30"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                  <Mail className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-muted">
                    {lang === "hi" ? "ईमेल" : "Email"}
                  </span>
                  <span className="mt-1 block break-all text-[13px] font-medium text-maroon">
                    {siteSettings.email}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              </a>

              <div className="flex items-start gap-4 rounded-2xl border border-line bg-cream-light p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                  <MapPin className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-muted">
                    {lang === "hi" ? "स्थान" : "Location"}
                  </span>
                  <span className="mt-1 block text-[12px] leading-6 font-medium text-maroon">
                    {siteSettings.address[lang]}
                  </span>
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={mapsLink(siteSettings)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-maroon px-4 text-[11px] font-medium text-cream transition-colors hover:bg-maroon-deep"
              >
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {ui.common.directions[lang]}
              </a>
              <a
                href={`tel:${siteSettings.phoneHref}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-[11px] font-medium text-maroon transition-colors hover:border-gold"
              >
                <Phone className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                {ui.common.callNow[lang]}
              </a>
            </div>
          </div>

          <div>
            <DonateForm
              lang={lang}
              purposes={sevaPurposes.map((purpose) => purpose.title[lang])}
            />
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

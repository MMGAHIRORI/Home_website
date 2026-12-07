import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { Ornament } from "@/components/Ornament";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { services } from "@/content/services";
import { aboutPage as aboutPageStatic } from "@/content/pages";
import { getAboutPage, getSiteSettings } from "@/lib/content-fetch";
import { ashram, localizedPath, siteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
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
    path: "/about",
    title:
      lang === "hi"
        ? "आश्रम परिचय — महर्षि मंगल गिरि आश्रम, अहिरोरी"
        : "About the Ashram — Maharshi Mangal Giri Ashram, Ahirori",
    description:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम, अहिरोरी के परिचय, संकल्प, दृष्टि, धार्मिक महत्व, मूल्यों एवं सेवाओं के बारे में जानें।"
        : "Learn about Maharshi Mangal Giri Ashram, Ahirori — its introduction, intention, vision, religious significance, values and services.",
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const aboutPageData = await getAboutPage(lang);

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${siteUrl}/${lang}/about#page`,
    url: `${siteUrl}/${lang}/about`,
    name:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम का परिचय"
        : "About Maharshi Mangal Giri Ashram",
    description: aboutPageStatic.description[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#ashram` },
  };

  return (
    <>
      <JsonLd data={aboutSchema} />
      <PageHero
        lang={lang}
        eyebrow={aboutPageData.eyebrow[lang]}
        title={aboutPageData.title[lang]}
        description={aboutPageData.description[lang]}
        breadcrumbs={[{ label: { hi: "आश्रम परिचय", en: "About the Ashram" }, href: "/about" }]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-shell grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow={aboutPageData.intro.eyebrow[lang]}
              title={aboutPageData.intro.title[lang]}
            />
            <div className="prose-ashram mt-7">
              {aboutPageData.intro.paragraphs[lang].map((paragraph: string) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={localizedPath(lang, "/services")} variant="secondary">
                {lang === "hi" ? "सेवाएँ देखें" : "Explore services"}
              </ButtonLink>
              <ButtonLink href={localizedPath(lang, "/contact")} variant="ghost">
                {lang === "hi" ? "संपर्क करें" : "Contact us"}
              </ButtonLink>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] border border-gold/25" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-cream p-2 shadow-soft">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                <Image
                  src="/images/portrait-shiv-giri.webp"
                  alt={aboutPageData.imageCaption[lang]}
                  fill
                  sizes="(max-width: 1024px) 90vw, 36rem"
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gold-light">
                    {lang === "hi" ? "आश्रम की आध्यात्मिक परंपरा" : "The Ashram's spiritual tradition"}
                  </p>
                  <p className="mt-2 font-heading text-xl font-semibold text-cream">
                    {ashram.predecessor[lang]}
                  </p>
                  <p className="mt-2 text-[10px] leading-5 text-cream/65">
                    {aboutPageData.imageCaption[lang]}
                  </p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-cream text-maroon shadow-card">
              <span className="font-heading text-2xl" aria-hidden="true">ॐ</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell">
          <div className="grid gap-5 md:grid-cols-2">
            <article className="rounded-3xl border border-line bg-cream-light p-7 sm:p-9">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/35 bg-gold/10 text-saffron-deep">
                <Eye className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h2 className="mt-6 font-heading text-2xl font-semibold text-maroon">
                {aboutPageData.mission.title[lang]}
              </h2>
              <p className="mt-4 text-[14px] leading-8 text-muted">
                {aboutPageData.mission.text[lang]}
              </p>
            </article>
            <article className="rounded-3xl border border-line bg-cream-light p-7 sm:p-9">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/35 bg-gold/10 text-saffron-deep">
                <Sparkles className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h2 className="mt-6 font-heading text-2xl font-semibold text-maroon">
                {aboutPageData.vision.title[lang]}
              </h2>
              <p className="mt-4 text-[14px] leading-8 text-muted">
                {aboutPageData.vision.text[lang]}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow={aboutPageData.significance.eyebrow[lang]}
              title={aboutPageData.significance.title[lang]}
            />
            <div className="prose-ashram mt-7">
              {aboutPageData.significance.paragraphs[lang].map((paragraph: string) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-8 rounded-2xl border border-gold/30 bg-gold/[0.06] p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
                <p className="text-[11px] leading-6 text-muted">
                  {lang === "hi"
                    ? "इतिहास, स्थापना वर्ष, पंजीकरण, पुरस्कार अथवा विशिष्ट धार्मिक दावे आश्रम द्वारा सत्यापित जानकारी उपलब्ध होने पर ही प्रकाशित किए जाएँगे।"
                    : "Historical details, establishment years, registrations, awards or specific religious claims will be published only when verified information is provided by the Ashram."}
                </p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-line bg-cream-light p-3 shadow-soft">
            <div className="relative overflow-hidden rounded-2xl bg-cream-deep">
              <Image
                src="/images/festival-invitation.webp"
                alt={lang === "hi" ? "आश्रम का उत्सव निमंत्रण — उपलब्ध पुरालेख" : "The Ashram's festival invitation — an available archival piece"}
                width={1494}
                height={273}
                sizes="(max-width: 1024px) 92vw, 46rem"
                className="h-auto w-full rounded-xl"
              />
            </div>
            <div className="p-4 sm:p-5">
              <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                {lang === "hi" ? "उपलब्ध पुरालेख" : "Available archive"}
              </p>
              <p className="mt-2 text-[11px] leading-6 text-muted">
                {lang === "hi"
                  ? "आश्रम द्वारा साझा किया गया उत्सव निमंत्रण। यह पुरालेख वेबसाइट पर उपलब्ध प्रामाणिक सामग्री के रूप में रखा गया है।"
                  : "A festival invitation shared by the Ashram. It is retained here as authentic available material."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 border-y border-line/80 bg-cream">
        <div className="container-shell">
          <SectionHeading
            eyebrow={aboutPageData.values.eyebrow[lang]}
            title={aboutPageData.values.title[lang]}
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {aboutPageData.values.items.map((item, index) => {
              const Icon = [Eye, Leaf, HeartHandshake, ShieldCheck][index] ?? Sparkles;
              return (
                <article key={item.title.en} className="rounded-3xl border border-cream/15 bg-cream/[0.04] p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold/30 text-gold-light">
                      <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="text-[10px] font-medium text-gold-dark">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-semibold text-maroon">
                    {item.title[lang]}
                  </h3>
                  <p className="mt-2 text-[12px] leading-6 text-muted">
                    {item.text[lang]}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-shell">
          <SectionHeading
            eyebrow={aboutPageData.activities.title[lang] && "आश्रम की गतिविधियाँ"}
            title={aboutPageData.activities.title[lang]}
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {aboutPageData.activities.items[lang].map((item, index) => (
              <article key={index} className="rounded-2xl border border-line bg-cream-light p-4 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-saffron-deep mx-auto mb-3">
                  <span className="text-sm" aria-hidden="true">ॐ</span>
                </span>
                <p className="text-[12px] font-medium text-maroon">{item}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-maroon-deep py-16 text-cream sm:py-24">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background:radial-gradient(circle_at_20%_10%,rgba(214,166,79,0.25),transparent_35%),radial-gradient(circle_at_90%_100%,rgba(232,117,22,0.16),transparent_40%)]"
          aria-hidden="true"
        />
        <div className="container-shell relative text-center">
          <p className="text-[10px] uppercase tracking-[0.24em] text-gold-light font-medium">
            {aboutPageData.leadershipCta.title[lang]}
          </p>
          <h2 className="mt-4 font-heading text-2xl font-semibold text-cream sm:text-4xl">
            {aboutPageData.leadershipCta.title[lang]}
          </h2>
          <p className="mt-6 mx-auto max-w-2xl text-[13px] leading-7 text-cream/65">
            {aboutPageData.leadershipCta.text[lang]}
          </p>
          <div className="mt-10">
            <Link
              href={localizedPath(lang, "/mahant-ji")}
              className="inline-flex items-center gap-2 rounded-full border border-maroon bg-maroon px-6 py-2.5 text-[12px] font-medium text-cream transition-colors hover:border-maroon-deep hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {aboutPageData.leadershipCta.cta[lang]}
              <ArrowRight className="h-4 w-4 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

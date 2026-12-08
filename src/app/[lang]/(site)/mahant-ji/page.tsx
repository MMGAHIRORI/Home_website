import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Film,
  Flower2,
  PlayCircle,
  Quote,
  ScrollText,
} from "lucide-react";

import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { Ornament } from "@/components/Ornament";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { mahantPage } from "@/content/pages";
import { getMahantProfile } from "@/lib/content-fetch";
import { ashram, localizedPath, siteUrl } from "@/lib/site";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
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
    path: "/mahant-ji",
    title:
      lang === "hi"
        ? "ब्रह्मलीन श्री शिवगिरि जी महाराज — आध्यात्मिक परंपरा"
        : "Bramhaleen Shiv Giri Ji Maharaj — Spiritual Tradition",
    description:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम की आध्यात्मिक परंपरा में ब्रह्मलीन श्री शिवगिरि जी महाराज का श्रद्धापूर्वक स्मरण।"
        : "A reverent remembrance of Bramhaleen Shiv Giri Ji Maharaj within the spiritual tradition of Maharshi Mangal Giri Ashram.",
    image: "/images/portrait-shiv-giri.webp",
  });
}

const sectionIcons = [Flower2, Quote];

export default async function MahantJiPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const [profile, currentProfile] = await Promise.all([
    getMahantProfile("mahant-ji"),
    getMahantProfile("spiritual-head"),
  ]);
  const pageTitle = profile?.title ?? mahantPage.title;
  const pageSubtitle = profile?.subtitle ?? mahantPage.subtitle;
  const introParagraphs = profile?.intro?.[lang]?.length
    ? profile.intro[lang]
    : mahantPage.intro[lang];
  const portraitImage = profile?.image ?? "/images/portrait-shiv-giri.webp";
  const portraitAlt = profile?.portraitAlt ?? mahantPage.portraitAlt;
  const portraitCaption =
    profile?.portraitCaption ?? mahantPage.portraitCaption;

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/${lang}/mahant-ji#page`,
    url: `${siteUrl}/${lang}/mahant-ji`,
    name: pageTitle[lang],
    description: pageSubtitle[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: {
      "@type": "Person",
      name: pageTitle[lang],
      description: pageSubtitle[lang],
      image: absoluteUrl(portraitImage),
      affiliation: { "@id": `${siteUrl}/#ashram` },
    },
  };

  return (
    <>
      <JsonLd data={pageSchema} />
      <PageHero
        lang={lang}
        eyebrow={mahantPage.eyebrow[lang]}
        title={pageTitle[lang]}
        description={pageSubtitle[lang]}
        breadcrumbs={[
          {
            label: { hi: "आध्यात्मिक परंपरा", en: "Spiritual tradition" },
            href: "/mahant-ji",
          },
          {
            label: {
              hi: "ब्रह्मलीन श्री शिवगिरि जी",
              en: "Bramhaleen Shiv Giri Ji",
            },
          },
        ]}
      />

      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="relative order-2 lg:order-1">
            <div
              className="absolute -inset-4 arch-outline border border-gold/30"
              aria-hidden="true"
            />
            <div className="temple-arch relative overflow-hidden border-[6px] border-cream-light bg-cream-deep shadow-soft ring-1 ring-gold/40">
              <div className="relative aspect-[4/5]">
                <Image
                  src={portraitImage}
                  alt={portraitAlt[lang]}
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 34rem"
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/85 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <p className="text-[9px] uppercase tracking-[0.24em] text-gold-light">
                    {lang === "hi" ? "ब्रह्मलीन संत" : "Bramhaleen saint"}
                  </p>
                  <p className="mt-2 font-heading text-[24px] font-semibold leading-snug text-cream">
                    {pageTitle[lang]}
                  </p>
                  <p className="mt-3 text-[10px] leading-5 text-cream/65">
                    {portraitCaption[lang]}
                  </p>
                </div>
              </div>
            </div>
            <div className="absolute -right-3 top-8 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-cream/95 text-maroon shadow-card sm:-right-5 sm:h-20 sm:w-20">
              <span className="font-heading text-2xl sm:text-3xl" aria-hidden="true">
                ॐ
              </span>
              <span
                className="absolute inset-1.5 rounded-full border border-gold/30"
                aria-hidden="true"
              />
            </div>
            <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-muted/70">
              {lang === "hi"
                ? "आश्रम की आध्यात्मिक परंपरा"
                : "The Ashram's spiritual tradition"}
            </p>
          </div>

          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow={lang === "hi" ? "श्रद्धापूर्ण स्मरण" : "Reverent remembrance"}
              title={
                lang === "hi"
                  ? "एक जीवन जो आस्था और सादगी से जुड़ा"
                  : "A life connected with faith and simplicity"
              }
            />
            <div className="prose-ashram mt-7">
              {introParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {mahantPage.sections.map((section, index) => {
                const Icon = sectionIcons[index] ?? BookOpen;
                return (
                  <article
                    key={section.title.en}
                    className="rounded-2xl border border-line bg-cream-light p-5"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/35 bg-gold/10 text-saffron-deep">
                      <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-heading text-lg font-semibold leading-snug text-maroon">
                      {section.title[lang]}
                    </h3>
                    <p className="mt-2 text-[12px] leading-6 text-muted">
                      {section.text[lang]}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-8 rounded-2xl border border-gold/30 bg-gold/[0.06] p-5">
              <p className="flex items-start gap-3 text-[11px] leading-6 text-muted">
                <ScrollText
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                {lang === "hi"
                  ? "किसी भी ऐतिहासिक तिथि, जीवनी अथवा उद्धरण को आश्रम द्वारा सत्यापित किए बिना प्रकाशित नहीं किया जाता।"
                  : "No historical date, biography or quotation is published without verification by the Ashram."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-gold/60" aria-hidden="true" />
              <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-saffron-deep">
                {mahantPage.archiveTitle[lang]}
              </p>
            </div>
            <h2 className="mt-4 font-heading text-2xl font-semibold leading-snug text-maroon sm:text-3xl">
              {lang === "hi"
                ? "आश्रम द्वारा साझा किया गया पुरालेख"
                : "An archival piece shared by the Ashram"}
            </h2>
            <div className="mt-6 overflow-hidden rounded-2xl border border-gold/30 bg-cream p-2 shadow-soft">
              <Image
                src="/images/festival-invitation.webp"
                alt={mahantPage.archiveCaption[lang]}
                width={1494}
                height={273}
                sizes="(max-width: 1024px) 92vw, 46rem"
                className="h-auto w-full rounded-xl"
              />
            </div>
            <p className="mt-4 text-[10px] leading-5 text-muted/80">
              {mahantPage.archiveCaption[lang]}
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-cream-light p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 text-gold-dark">
                  <Camera className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                    {mahantPage.mediaTitle[lang]}
                  </p>
                  <p className="mt-1 text-[12px] text-muted">
                    {lang === "hi"
                      ? "उपलब्ध छायाचित्र संग्रह में देखें"
                      : "See the available photographs"}
                  </p>
                </div>
              </div>
              <Link
                href={localizedPath(lang, "/gallery")}
                className="mt-4 inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                {lang === "hi" ? "गैलरी देखें" : "Open the gallery"}
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-2xl border border-line bg-cream-light p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 text-gold-dark">
                  <Film className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                    {lang === "hi" ? "वीडियो" : "Video"}
                  </p>
                  <p className="mt-1 text-[12px] text-muted">
                    {mahantPage.videoNote[lang]}
                  </p>
                </div>
              </div>
              <span className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-muted/60">
                <PlayCircle className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                {lang === "hi" ? "आधिकारिक वीडियो शीघ्र" : "Official video coming soon"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-maroon-deep p-7 text-cream shadow-soft sm:p-12">
            <div
              className="pointer-events-none absolute inset-0 opacity-25 [background:repeating-conic-gradient(from_0deg_at_88%_8%,rgba(214,166,79,0.3)_0deg_1deg,transparent_1deg_10deg)]"
              aria-hidden="true"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-gold-light">
                  {mahantPage.currentHead.title[lang]}
                </p>
                <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight text-cream sm:text-4xl">
                  {currentProfile?.title?.[lang] ?? ashram.spiritualHead[lang]}
                </h2>
                <p className="mt-4 max-w-xl text-[13px] leading-7 text-cream/65">
                  {currentProfile?.subtitle?.[lang] ?? mahantPage.currentHead.text[lang]}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <ButtonLink href={localizedPath(lang, "/spiritual-head")} variant="gold">
                  {mahantPage.currentHead.cta[lang]}
                </ButtonLink>
                <ButtonLink
                  href={localizedPath(lang, "/contact")}
                  variant="light"
                  showArrow={false}
                >
                  {lang === "hi" ? "संपर्क करें" : "Contact"}
                </ButtonLink>
              </div>
            </div>
          </div>
          <Ornament className="mt-14 opacity-70" />
        </div>
      </section>
    </>
  );
}

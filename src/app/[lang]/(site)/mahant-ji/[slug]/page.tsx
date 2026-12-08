import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Phone, Sparkles } from "lucide-react";

import { AshramContactCard } from "@/components/AshramContactCard";
import { ButtonLink } from "@/components/ButtonLink";
import { JsonLd } from "@/components/JsonLd";
import { Ornament } from "@/components/Ornament";
import { PageHero } from "@/components/PageHero";
import { PortraitPlaceholder } from "@/components/PortraitPlaceholder";
import { SectionHeading } from "@/components/SectionHeading";
import { getMahantProfiles, getSiteSettings } from "@/lib/content-fetch";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { localizedPath, mahantProfilePath, siteUrl } from "@/lib/site";
import { ui } from "@/lib/ui";
import { assertLang } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const profiles = await getMahantProfiles();
  const profile = profiles.find((item) => item.slug === slug);
  if (!profile) return {};

  return pageMetadata({
    lang,
    path: mahantProfilePath(profile.slug),
    title: profile.title[lang],
    description: profile.subtitle[lang],
    image: profile.image,
  });
}

export default async function MahantProfileDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);

  if (slug === "mahant-ji") redirect(`/${lang}/mahant-ji`);
  if (slug === "spiritual-head") redirect(`/${lang}/spiritual-head`);

  const [profiles, siteSettings] = await Promise.all([
    getMahantProfiles(),
    getSiteSettings(lang),
  ]);
  const profile = profiles.find((item) => item.slug === slug);
  if (!profile) notFound();

  const others = profiles.filter((item) => item.slug !== profile.slug);

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${siteUrl}/${lang}/mahant-ji/${profile.slug}#page`,
    url: `${siteUrl}/${lang}/mahant-ji/${profile.slug}`,
    name: profile.title[lang],
    description: profile.subtitle[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    mainEntity: {
      "@type": "Person",
      name: profile.title[lang],
      description: profile.subtitle[lang],
      affiliation: { "@id": `${siteUrl}/#ashram` },
      ...(profile.image ? { image: absoluteUrl(profile.image) } : {}),
    },
  };

  return (
    <>
      <JsonLd data={pageSchema} />
      <PageHero
        lang={lang}
        eyebrow={lang === "hi" ? "आध्यात्मिक परंपरा" : "Spiritual tradition"}
        title={profile.title[lang]}
        description={profile.subtitle[lang]}
        breadcrumbs={[
          {
            label: { hi: "आध्यात्मिक परंपरा", en: "Spiritual tradition" },
            href: "/mahant-ji",
          },
          { label: profile.title },
        ]}
      />

      <section className="relative py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="relative order-2 lg:order-1">
            <div
              className="absolute -inset-4 arch-outline border border-gold/30"
              aria-hidden="true"
            />
            <div className="temple-arch relative overflow-hidden border-[6px] border-cream-light bg-cream-deep shadow-soft ring-1 ring-gold/40">
              {profile.image ? (
                <div className="relative aspect-[4/5]">
                  <Image
                    src={profile.image}
                    alt={profile.portraitAlt?.[lang] ?? profile.title[lang]}
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 34rem"
                    className="object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/85 via-transparent to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                    <p className="text-[9px] uppercase tracking-[0.24em] text-gold-light">
                      {lang === "hi" ? "आश्रम परंपरा" : "Ashram tradition"}
                    </p>
                    <p className="mt-2 font-heading text-[24px] font-semibold leading-snug text-cream">
                      {profile.title[lang]}
                    </p>
                    {profile.portraitCaption && (
                      <p className="mt-3 text-[10px] leading-5 text-cream/65">
                        {profile.portraitCaption[lang]}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <PortraitPlaceholder
                  lang={lang}
                  title={ui.common.photoComingSoon[lang]}
                  text={profile.subtitle[lang]}
                  className="min-h-[30rem] rounded-none border-0 sm:min-h-[34rem]"
                />
              )}
            </div>
            {!profile.image && (
              <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-gold/35 bg-cream px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-gold-dark shadow-card">
                <Sparkles className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                {ui.common.photoComingSoon[lang]}
              </div>
            )}
          </div>

          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow={lang === "hi" ? "आध्यात्मिक परिचय" : "Spiritual profile"}
              title={profile.title[lang]}
              description={profile.subtitle[lang]}
            />

            {profile.intro[lang].length > 0 && (
              <div className="prose-ashram mt-7">
                {profile.intro[lang].map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                href={
                  profile.ctaHref && /^https?:\/\//i.test(profile.ctaHref)
                    ? profile.ctaHref
                    : localizedPath(
                        lang,
                        profile.ctaHref?.startsWith("/") ? profile.ctaHref : "/contact",
                      )
                }
                external={Boolean(profile.ctaHref && /^https?:\/\//i.test(profile.ctaHref))}
              >
                {profile.ctaLabel?.[lang] ?? ui.common.contactAshram[lang]}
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

            <div className="mt-10">
              <AshramContactCard lang={lang} />
            </div>

            <div className="mt-8">
              <Link
                href={localizedPath(lang, "/mahant-ji")}
                className="inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "आध्यात्मिक परंपरा देखें" : "Explore spiritual tradition"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="border-t border-line/80 bg-cream-deep/45 py-16 sm:py-20">
          <div className="container-shell">
            <h2 className="font-heading text-2xl font-semibold text-maroon sm:text-3xl">
              {lang === "hi" ? "आश्रम की गुरु-परंपरा" : "Spiritual leadership of the Ashram"}
            </h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <Link
                  key={other.slug}
                  href={localizedPath(lang, mahantProfilePath(other.slug))}
                  className="group flex flex-col rounded-3xl border border-line bg-cream-light p-6 transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-card"
                >
                  <p className="font-heading text-xl font-semibold text-maroon">
                    {other.title[lang]}
                  </p>
                  <p className="mt-2 flex-1 text-[12px] leading-6 text-muted">
                    {other.subtitle[lang]}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium text-maroon">
                    {ui.common.viewDetails[lang]}
                    <ArrowRight
                      className="h-3.5 w-3.5 text-gold-dark transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
            <Ornament className="mt-14 opacity-70" />
          </div>
        </section>
      )}
    </>
  );
}

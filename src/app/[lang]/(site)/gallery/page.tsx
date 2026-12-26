import { VisitorFrame } from "@/components/VisitorMedia";
import Image from "next/image";
import Link from "next/link";
import {
  Camera,
  Images,
  Info,
  PlayCircle,
  Youtube,
} from "lucide-react";

import { GalleryGrid } from "@/components/GalleryGrid";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { VisitCta } from "@/components/VisitCta";
import {
  galleryPage,
  videos,
} from "@/content/gallery";
import { getGalleryItems } from "@/lib/content-fetch";
import { localizedPath, siteUrl } from "@/lib/site";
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
  return pageMetadata({
    lang,
    path: "/gallery",
    title:
      lang === "hi"
        ? "चित्र एवं वीडियो दीर्घा — महर्षि मंगल गिरि आश्रम"
        : "Photo & Video Gallery — Maharshi Mangal Giri Ashram",
    description: galleryPage.description[lang],
    image: "/images/portrait-shiv-giri.webp",
  });
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const galleryItems = await getGalleryItems(lang);

  const gallerySchema = {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "@id": `${siteUrl}/${lang}/gallery#page`,
    url: `${siteUrl}/${lang}/gallery`,
    name: galleryPage.title[lang],
    description: galleryPage.description[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    associatedMedia: galleryItems.map((item) => ({
      "@type": "ImageObject",
      contentUrl: absoluteUrl(item.src),
      name: item.caption[lang],
      description: item.alt[lang],
      width: item.width,
      height: item.height,
    })),
  };

  return (
    <>
      <JsonLd data={gallerySchema} />
      <PageHero
        lang={lang}
        eyebrow={galleryPage.eyebrow[lang]}
        title={galleryPage.title[lang]}
        description={galleryPage.description[lang]}
        breadcrumbs={[
          {
            label: { hi: "चित्र एवं वीडियो", en: "Gallery" },
          },
        ]}
      />

      <section className="py-14 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line/80 bg-cream-light/85 px-5 py-4 shadow-soft">
            <p className="flex items-center gap-2.5 text-[13px] leading-6 text-muted">
              <Camera
                className="h-4 w-4 shrink-0 text-gold-dark"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <span>{galleryPage.photoNote[lang]}</span>
            </p>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-maroon">
              <Images className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {galleryItems.length} {lang === "hi" ? "छायाचित्र" : "photographs"}
            </span>
          </div>

          <div className="mt-9">
            <GalleryGrid lang={lang} items={galleryItems} />
          </div>
        </div>
      </section>

      <section id="videos" className="border-y border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-saffron-deep">
                {galleryPage.videoTitle[lang]}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi" ? "आश्रम का वीडियो दर्शन" : "Video darshan of the Ashram"}
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream-light px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-maroon">
              <Youtube className="h-3.5 w-3.5 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {lang === "hi" ? "आधिकारिक चैनल शीघ्र" : "Official channel coming soon"}
            </span>
          </div>

          {videos.length > 0 ? (
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <article
                  key={video.id}
                  className="overflow-hidden rounded-2xl border border-line bg-cream-light"
                >
                  <div className="aspect-video bg-maroon-deep">
                    <VisitorFrame lang={lang}
                      src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
                      title={video.title[lang]}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                      className="h-full w-full"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading text-lg text-maroon">
                      {video.title[lang]}
                    </h3>
                    {video.description && (
                      <p className="mt-2 text-[11px] leading-6 text-muted">
                        {video.description[lang]}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 overflow-hidden rounded-3xl border border-dashed border-gold/40 bg-cream-light">
              <div className="grid md:grid-cols-[0.9fr_1.1fr]">
                <div className="relative min-h-56 overflow-hidden bg-maroon-deep">
                  <Image
                    src="/images/aarti-detail.webp"
                    alt={lang === "hi" ? "आश्रम आरती दर्शन" : "Aarti darshan at the Ashram"}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className="object-cover object-center opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep via-maroon-deep/30 to-transparent" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full border border-cream/30 bg-maroon-deep/40 text-cream backdrop-blur-sm">
                      <PlayCircle className="h-7 w-7" strokeWidth={1.4} aria-hidden="true" />
                    </span>
                  </span>
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                    <Info className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                    {lang === "hi" ? "वीडियो उपलब्ध नहीं" : "No videos available yet"}
                  </p>
                  <p className="mt-3 text-[12px] leading-7 text-muted">
                    {galleryPage.videoEmpty[lang]}
                  </p>
                  <Link
                    href={localizedPath(lang, "/contact")}
                    className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
                  >
                    {ui.common.contactAshram[lang]}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

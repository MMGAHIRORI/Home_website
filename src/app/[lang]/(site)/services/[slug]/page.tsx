import { sevaLink } from "@/lib/seva";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  Sparkles,
} from "lucide-react";

import { AshramContactCard } from "@/components/AshramContactCard";
import { JsonLd } from "@/components/JsonLd";
import { Ornament } from "@/components/Ornament";
import { PageHero } from "@/components/PageHero";
import { ServiceCard } from "@/components/ServiceCard";
import { ServiceIcon } from "@/components/ServiceIcon";
import { VisitCta } from "@/components/VisitCta";
import { getService, services } from "@/content/services";
import { localizedPath } from "@/lib/site";
import { pageMetadata, serviceSchema } from "@/lib/seo";
import { assertLang } from "@/lib/utils";

export const revalidate = 60;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({
    lang,
    path: `/services/${service.slug}`,
    title: `${service.title[lang]} — ${lang === "hi" ? "आश्रम सेवाएँ" : "Ashram Services"}`,
    description: service.short[lang],
    image: service.image,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLang(rawLang);
  const service = getService(slug);
  if (!service) notFound();

  const related = [
    ...services.filter(
      (candidate) =>
        candidate.slug !== service.slug && candidate.category === service.category,
    ),
    ...services.filter(
      (candidate) =>
        candidate.slug !== service.slug && candidate.category !== service.category,
    ),
  ].slice(0, 3);

  return (
    <>
      <JsonLd
        data={serviceSchema(lang, {
          name: service.title[lang],
          description: service.short[lang],
          slug: service.slug,
        })}
      />
      {service.slug === "darshan" && <a className="programme-note" href={`/${lang}/daily-darshan`}>{lang === "hi" ? "दैनिक दर्शन, पंचांग और आरती समय देखें" : "See daily darshan, Panchang and aarti times"}</a>}
      <PageHero
        lang={lang}
        eyebrow={
          lang === "hi" ? "आश्रम की धार्मिक सेवा" : "A religious service of the Ashram"
        }
        title={service.title[lang]}
        description={service.intro[lang]}
        breadcrumbs={[
          { label: { hi: "सेवाएँ", en: "Services" }, href: "/services" },
          { label: service.title },
        ]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-saffron-deep">
                <ServiceIcon name={service.icon} className="h-6 w-6" />
              </span>
              <div>
                <p className="text-[9px] uppercase tracking-[0.22em] text-gold-dark">
                  {service.englishTitle}
                </p>
                <p className="mt-1 text-[11px] text-muted">
                  {lang === "hi"
                    ? "महर्षि मंगल गिरि आश्रम, अहिरोरी"
                    : "Maharshi Mangal Giri Ashram, Ahirori"}
                </p>
              </div>
            </div>

            <div className="prose-ashram mt-8">
              {service.paragraphs[lang].map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {service.slug !== "darshan" && <Link className="seva-submit mt-6" href={localizedPath(lang,sevaLink(service.slug))}>
              {service.slug === "bhandara" ? (lang === "hi" ? "भंडारे में सहयोग दें" : "Sponsor a Bhandara") :
                service.slug === "festivals" ? (lang === "hi" ? "स्वयंसेवा से जुड़ें" : "Volunteer at a festival") :
                (lang === "hi" ? "पूजा अनुरोध भेजें" : "Request a ceremony")}
            </Link>}

            <div className="mt-9">
              <h2 className="font-heading text-2xl font-semibold text-maroon">
                {lang === "hi" ? "मुख्य बातें" : "At a glance"}
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {service.highlights[lang].map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 rounded-xl border border-line/80 bg-cream-light px-3.5 py-3"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                      <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className="text-[11px] leading-5 text-muted">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            {service.image && (
              <figure className="mt-10">
                <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-cream p-2 shadow-soft">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-cream-deep">
                    <Image
                      src={service.image}
                      alt={service.imageAlt?.[lang] ?? service.title[lang]}
                      fill
                      sizes="(max-width: 1024px) 92vw, 46rem"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                {service.imageCaption && (
                  <figcaption className="mt-3 text-[10px] leading-5 text-muted/80">
                    {service.imageCaption[lang]}
                  </figcaption>
                )}
              </figure>
            )}

            {service.note && (
              <div className="mt-10 rounded-2xl border border-gold/35 bg-gold/[0.07] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron-deep">
                      {lang === "hi" ? "कृपया ध्यान दें" : "Please note"}
                    </p>
                    <p className="mt-2 text-[12px] leading-7 text-muted">
                      {service.note[lang]}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href={localizedPath(lang, "/services")}
                className="inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "सभी सेवाएँ" : "All services"}
              </Link>
              <Link
                href={localizedPath(lang, "/contact")}
                className="group inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
              >
                {lang === "hi" ? "इस सेवा के बारे में पूछें" : "Enquire about this service"}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="space-y-5">
            <AshramContactCard
              lang={lang}
              note={
                lang === "hi"
                  ? "इस सेवा की उपलब्धता, तिथि एवं व्यवस्था की पुष्टि के लिए संपर्क करें।"
                  : "Contact us to confirm availability, dates and arrangements for this service."
              }
            />

            <div className="rounded-3xl border border-line bg-cream-light p-6">
              <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                <Sparkles className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "अन्य सेवाएँ" : "Other services"}
              </p>
              <ul className="mt-4 divide-y divide-line/80">
                {services
                  .filter((candidate) => candidate.slug !== service.slug)
                  .slice(0, 6)
                  .map((candidate) => (
                    <li key={candidate.slug}>
                      <Link
                        href={localizedPath(lang, `/services/${candidate.slug}`)}
                        className="group flex items-center gap-3 py-2.5"
                      >
                        <ServiceIcon
                          name={candidate.icon}
                          className="h-3.5 w-3.5 text-gold-dark"
                        />
                        <span className="flex-1 text-[11px] text-muted transition-colors group-hover:text-maroon">
                          {candidate.title[lang]}
                        </span>
                        <ArrowRight
                          className="h-3 w-3 text-gold-dark/60 transition-transform group-hover:translate-x-0.5"
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-saffron-deep">
                {lang === "hi" ? "आगे देखें" : "Explore further"}
              </p>
              <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                {lang === "hi" ? "आश्रम की अन्य सेवाएँ" : "More services of the Ashram"}
              </h2>
            </div>
            <Link
              href={localizedPath(lang, "/services")}
              className="group inline-flex items-center gap-2 text-[11px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
            >
              {lang === "hi" ? "सभी सेवाएँ" : "All services"}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </Link>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((candidate, index) => (
              <ServiceCard
                key={candidate.slug}
                lang={lang}
                service={candidate}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
      <Ornament className="bg-cream-deep py-8 opacity-70" />
    </>
  );
}

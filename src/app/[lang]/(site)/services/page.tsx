import Link from "next/link";
import { ArrowRight, Check, HeartHandshake } from "lucide-react";

import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { ServiceCard } from "@/components/ServiceCard";
import { VisitCta } from "@/components/VisitCta";
import { serviceCategories, services } from "@/content/services";
import { localizedPath, siteUrl } from "@/lib/site";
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
    path: "/services",
    title:
      lang === "hi"
        ? "धार्मिक सेवाएँ — दर्शन, पूजा, यज्ञ, कथा, भंडारा"
        : "Religious Services — Darshan, Puja, Yagya, Katha, Bhandara",
    description:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम में दर्शन, पूजा, यज्ञ, शिवपुराण कथा, उत्सव, भंडारा, गद्दी पूजन, विवाह एवं जाप की सेवाएँ।"
        : "Services at Maharshi Mangal Giri Ashram: darshan, puja, yagya, Shivpuran Katha, festivals, bhandara, Gadi Pujan, weddings and jaap.",
  });
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);

  const servicesSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteUrl}/${lang}/services#page`,
    url: `${siteUrl}/${lang}/services`,
    name:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम की धार्मिक सेवाएँ"
        : "Religious services at Maharshi Mangal Giri Ashram",
    description:
      lang === "hi"
        ? "दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव, भंडारा, गद्दी पूजन, विवाह एवं जाप।"
        : "Darshan, puja, yagya, Shivpuran Katha, religious festivals, bhandara, Gadi Pujan, weddings and jaap.",
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#ashram` },
  };

  return (
    <>
      <JsonLd data={servicesSchema} />
      <PageHero
        lang={lang}
        eyebrow={lang === "hi" ? "धार्मिक सेवाएँ" : "Religious services"}
        title={
          lang === "hi"
            ? "श्रद्धा एवं संस्कार की सेवाएँ"
            : "Services of devotion and samskara"
        }
        description={
          lang === "hi"
            ? "आश्रम में दर्शन, पूजन, यज्ञ, कथा, उत्सव और सेवा के माध्यम से सनातन परंपरा से जुड़ने के अनेक अवसर हैं। सेवा, तिथि एवं व्यवस्था की पुष्टि आश्रम से संपर्क करके करें।"
            : "The Ashram offers many ways to connect with Sanatan tradition through darshan, puja, yagya, katha, festivals and seva. Please contact the Ashram to confirm availability, dates and arrangements."
        }
        breadcrumbs={[
          {
            label: { hi: "सेवाएँ", en: "Services" },
          },
        ]}
      />

      <Link className="programme-note" href={localizedPath(lang,"/seva")}>
        {lang === "hi" ? "पूजा, रुद्राभिषेक, भंडारा एवं स्वयंसेवा के लिए अनुरोध करें" : "Request a puja, Rudrabhishek, Bhandara or volunteer service"}
      </Link>
      <section className="py-16 sm:py-20">
        <div className="container-shell">
          <div className="grid gap-4 border-y border-line/80 py-6 sm:grid-cols-3">
            {[
              {
                title: { hi: "श्रद्धा", en: "Reverence" },
                text: {
                  hi: "हर सेवा पारंपरिक सम्मान और श्रद्धा के साथ।",
                  en: "Every service is offered with traditional respect and devotion.",
                },
              },
              {
                title: { hi: "समन्वय", en: "Coordination" },
                text: {
                  hi: "तिथि, विधि और व्यवस्था की पूर्व पुष्टि।",
                  en: "Dates, ritual and arrangements confirmed in advance.",
                },
              },
              {
                title: { hi: "सेवा-भाव", en: "Spirit of seva" },
                text: {
                  hi: "सेवा के केंद्र में सहभाव और समान आदर।",
                  en: "Fellowship and equal dignity at the heart of service.",
                },
              },
            ].map((item) => (
              <div key={item.title.en} className="flex items-start gap-3 px-1">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                  <Check className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-maroon">
                    {item.title[lang]}
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">
                    {item.text[lang]}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 space-y-16">
            {serviceCategories.map((category) => {
              const categoryServices = services.filter(
                (service) => service.category === category.key,
              );
              if (!categoryServices.length) return null;
              return (
                <div key={category.key}>
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-saffron-deep">
                        {category.label[lang]}
                      </p>
                      <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
                        {category.key === "daily" &&
                          (lang === "hi"
                            ? "दैनिक साधना एवं पूजन"
                            : "Daily sadhana and puja")}
                        {category.key === "ceremony" &&
                          (lang === "hi"
                            ? "अनुष्ठान एवं संस्कार"
                            : "Rituals and samskaras")}
                        {category.key === "community" &&
                          (lang === "hi"
                            ? "उत्सव एवं सामूहिक सेवा"
                            : "Festivals and collective seva")}
                      </h2>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-muted/60">
                      {String(categoryServices.length).padStart(2, "0")}{" "}
                      {lang === "hi" ? "सेवाएँ" : "services"}
                    </span>
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {categoryServices.map((service, index) => (
                      <ServiceCard
                        key={service.slug}
                        lang={lang}
                        service={service}
                        index={index}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-line/80 bg-cream-deep/45 py-16 sm:py-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow={lang === "hi" ? "सेवा में सहभागिता" : "Participation in seva"}
            title={
              lang === "hi"
                ? "किसी सेवा के लिए पूर्व संपर्क करें"
                : "Please contact us before arranging a service"
            }
            description={
              lang === "hi"
                ? "किसी भी धार्मिक सेवा की उपलब्धता, तिथि, विधि अथवा सहयोग की जानकारी आश्रम से सीधे प्राप्त करें। वेबसाइट पर मूल्य अथवा अपुष्ट तिथियाँ प्रकाशित नहीं की जाती हैं।"
                : "Please obtain information about availability, dates, ritual and support directly from the Ashram. Prices and unconfirmed dates are not published on this website."
            }
          />
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={localizedPath(lang, "/contact")}
              className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-maroon px-6 text-[12px] font-medium text-cream transition-colors hover:bg-maroon-deep"
            >
              {ui.common.contactAshram[lang]}
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </Link>
            <Link
              href={localizedPath(lang, "/donate")}
              className="group inline-flex items-center gap-2 text-[12px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
            >
              <HeartHandshake className="h-4 w-4 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {lang === "hi" ? "सेवा एवं दान के बारे में जानें" : "Learn about seva and giving"}
            </Link>
          </div>
        </div>
      </section>

      <VisitCta lang={lang} />
    </>
  );
}

import { VisitorFrame } from "@/components/VisitorMedia";
import { VisitHours } from "@/components/VisitHours";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  ShieldCheck,
} from "lucide-react";

import { AshramContactCard } from "@/components/AshramContactCard";
import { ContactForm } from "@/components/ContactForm";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { contactPage } from "@/content/pages";
import { getSiteSettings } from "@/lib/content-fetch";
import {
  localizedPath,
  mapsLink,
  whatsappLink,
} from "@/lib/site";
import { faqSchema, pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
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
    path: "/contact",
    title:
      lang === "hi"
        ? "संपर्क एवं आगमन — महर्षि मंगल गिरि आश्रम"
        : "Contact & Visiting — Maharshi Mangal Giri Ashram",
    description: contactPage.description[lang],
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const siteSettings = await getSiteSettings(lang);

  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: contactPage.title[lang],
    description: contactPage.description[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    mainEntity: { "@id": `${siteUrl}/#ashram` },
  };

  const faqs = contactPage.faqs.map((faq) => ({
    question: faq.q[lang],
    answer: faq.a[lang],
  }));

  return (
    <>
      <JsonLd data={[contactPageSchema, faqSchema(faqs)]} />
      <VisitHours lang={lang} settings={siteSettings} />
      <PageHero
        lang={lang}
        eyebrow={contactPage.eyebrow[lang]}
        title={contactPage.title[lang]}
        description={contactPage.description[lang]}
        breadcrumbs={[
          {
            label: { hi: "संपर्क", en: "Contact" },
          },
        ]}
      />

      <section className="py-14 sm:py-20">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <SectionHeading
              eyebrow={contactPage.infoTitle[lang]}
              title={
                lang === "hi"
                  ? "आश्रम से सीधे जुड़ें"
                  : "Reach the Ashram directly"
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
                    {contactPage.phoneLabel[lang]}
                  </span>
                  <span className="mt-1 block text-[14px] font-medium text-maroon">
                    {siteSettings.phone}
                  </span>
                </span>
                <span className="text-[9px] uppercase tracking-[0.14em] text-gold-dark">
                  {ui.common.callNow[lang]}
                </span>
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
                    {contactPage.emailLabel[lang]}
                  </span>
                  <span className="mt-1 block break-all text-[13px] font-medium text-maroon">
                    {siteSettings.email}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              </a>

              <a
                href={whatsappLink(
                  lang === "hi"
                    ? "नमस्ते, आश्रम के बारे में जानकारी चाहिए।"
                    : "Namaste, I would like information about the Ashram.",
                  siteSettings,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-2xl border border-line bg-cream-light p-4 transition-colors hover:border-gold hover:bg-cream-deep/30"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#1f8f56]/30 bg-[#1f8f56]/10 text-[#1f7a49]">
                  <MessageCircle className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-muted">
                    {contactPage.whatsappLabel[lang]}
                  </span>
                  <span className="mt-1 block text-[13px] font-medium text-maroon">
                    {siteSettings.phone}
                  </span>
                </span>
                <span className="text-[9px] uppercase tracking-[0.14em] text-gold-dark">
                  {lang === "hi" ? "चैट करें" : "Chat"}
                </span>
              </a>

              <div className="flex items-start gap-4 rounded-2xl border border-line bg-cream-light p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-saffron-deep">
                  <MapPin className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[9px] uppercase tracking-[0.18em] text-muted">
                    {contactPage.addressLabel[lang]}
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
            <ContactForm lang={lang} siteSettings={siteSettings} />
          </div>
        </div>
      </section>

      <section className="border-y border-line/80 bg-cream-deep/45 py-14 sm:py-20">
        <div className="container-shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow={contactPage.mapTitle[lang]}
              title={
                lang === "hi"
                  ? "आश्रम का स्थान एवं मार्ग"
                  : "The Ashram's location and route"
              }
            />
            <p className="mt-5 max-w-xl text-[12px] leading-7 text-muted">
              {siteSettings.mapPin ? siteSettings.address[lang] : contactPage.mapNote[lang]}
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-gold/30 bg-cream-light p-1.5 shadow-soft">
              <VisitorFrame lang={lang}
                src={siteSettings.mapEmbedUrl}
                title={contactPage.mapTitle[lang]}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-72 w-full rounded-xl border-0 sm:h-80"
              />
            </div>
            <p className="mt-3 text-[10px] leading-5 text-muted/70">
              {siteSettings.mapPin ? contactPage.directionsNote[lang] : (lang === "hi" ? "यात्रा से पहले फोन पर स्थान की पुष्टि करें।" : "Call to confirm the location before travelling.")}
            </p>
          </div>

          <AshramContactCard
            lang={lang}
            title={contactPage.visitTitle[lang]}
            note={contactPage.visitText[lang]}
          />
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow={lang === "hi" ? "सहायता" : "Help"}
              title={contactPage.faqTitle[lang]}
              description={
                lang === "hi"
                  ? "दर्शन, दान एवं आगमन से जुड़े कुछ सामान्य प्रश्नों के उत्तर।"
                  : "Answers to some common questions about darshan, giving and visiting."
              }
            />
            <div className="mt-7 flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/[0.06] p-4">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <p className="text-[11px] leading-6 text-muted">
                {contactPage.privacyNote[lang]}{" "}
                <Link
                  href={localizedPath(lang, "/privacy")}
                  className="text-maroon underline decoration-gold/50 underline-offset-2 hover:text-saffron-deep"
                >
                  {ui.footer.privacy[lang]}
                </Link>
              </p>
            </div>
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-cream-light p-4">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              <p className="text-[11px] leading-6 text-muted">
                {lang === "hi"
                  ? "दर्शन अथवा कार्यक्रम का कोई समय इस वेबसाइट पर अपुष्ट रूप से प्रकाशित नहीं किया गया है। कृपया पहले फोन करें।"
                  : "No unconfirmed darshan or programme timing is published on this website. Please call first."}
              </p>
            </div>
          </div>

          <div className="divide-y divide-line border-y border-line">
            {contactPage.faqs.map((faq, index) => (
              <details key={faq.q.en} className="group py-1" open={index === 0}>
                <summary className="flex cursor-pointer items-start justify-between gap-4 py-4 font-heading text-[16px] font-medium leading-snug text-maroon transition-colors hover:text-saffron-deep">
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 text-[10px] font-sans tracking-[0.18em] text-gold-dark">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {faq.q[lang]}
                  </span>
                  <Plus
                    className="faq-icon mt-1 h-4 w-4 shrink-0 text-gold-dark transition-transform duration-300"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-5 pl-8 pr-8 text-[12px] leading-7 text-muted">
                  {faq.a[lang]}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

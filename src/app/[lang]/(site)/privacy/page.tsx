import Link from "next/link";
import { ArrowUpRight, Mail, ShieldCheck } from "lucide-react";

import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { privacyPage } from "@/content/pages";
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
    path: "/privacy",
    title:
      lang === "hi"
        ? "गोपनीयता नीति — महर्षि मंगल गिरि आश्रम"
        : "Privacy Policy — Maharshi Mangal Giri Ashram",
    description: privacyPage.description[lang],
    noIndex: false,
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/${lang}/privacy#page`,
    url: `${siteUrl}/${lang}/privacy`,
    name: privacyPage.title[lang],
    description: privacyPage.description[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    isPartOf: { "@id": `${siteUrl}/#website` },
  };

  return (
    <>
      <JsonLd data={pageSchema} />
      <PageHero
        lang={lang}
        eyebrow={privacyPage.eyebrow[lang]}
        title={privacyPage.title[lang]}
        description={privacyPage.description[lang]}
        breadcrumbs={[
          {
            label: { hi: "गोपनीयता नीति", en: "Privacy policy" },
          },
        ]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.32fr_0.68fr] lg:gap-20">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl border border-line bg-cream-light p-6">
              <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                <ShieldCheck className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "सारांश" : "Summary"}
              </p>
              <p className="mt-3 text-[12px] leading-7 text-muted">
                {lang === "hi"
                  ? "यह नीति बताती है कि संपर्क एवं सेवा-दान फ़ॉर्म से मिली जानकारी का उपयोग केवल आपके प्रश्न के उत्तर और सेवा रसीद भेजने के लिए किया जाता है।"
                  : "This policy explains that information received through the contact and seva offering forms is used only to respond to your enquiry and send seva receipts."}
              </p>
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted/60">
                  {lang === "hi" ? "प्रश्न हों तो संपर्क करें" : "Questions? Contact us"}
                </p>
                <a
                  href="mailto:mmgahirori@gmail.com"
                  className="mt-2 inline-flex items-center gap-2 break-all text-[11px] text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
                >
                  <Mail className="h-3 w-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  mmgahirori@gmail.com
                </a>
              </div>
              <div className="mt-5 border-t border-line pt-4">
                <Link
                  href={localizedPath(lang, "/contact")}
                  className="inline-flex items-center gap-2 text-[11px] font-medium text-maroon hover:text-saffron-deep"
                >
                  {ui.common.contactAshram[lang]}
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>

          <div className="max-w-3xl">
            <div className="space-y-9">
              <section><h2 className="font-heading text-xl text-maroon">{lang==="hi"?"ऑफलाइन सुविधा और सूचनाएँ":"Offline access and reminders"}</h2>
              <p className="mt-3 text-sm leading-7">{lang==="hi"?"सार्वजनिक संपर्क, कार्यक्रम और डेटा सेटिंग इस डिवाइस पर सहेजे जाते हैं। इन्हें हटाने के लिए ब्राउज़र का साइट डेटा साफ करें। अनुमति मिलने पर हम कार्यक्रम की सूचना भेजने के लिए आपका ब्राउज़र पुश पता, कुंजियाँ और भाषा सहेजते हैं। सदस्यता हटाने के लिए पहले नीचे सूचनाएँ बंद करें।":"This device stores public visit details, event listings and your data preference. With permission we store your browser push endpoint, keys and language for event reminders. Turn off reminders in the footer to remove your subscription before clearing site data to remove offline information."}</p></section>
              {privacyPage.sections.map((section, index) => (
                <section key={section.title.en}>
                  <div className="flex items-baseline gap-3">
                    <span className="font-heading text-[11px] tracking-[0.18em] text-gold-dark">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 className="font-heading text-xl font-semibold leading-snug text-maroon sm:text-2xl">
                      {section.title[lang]}
                    </h2>
                  </div>
                  <p className="mt-3 pl-7 text-[13px] leading-8 text-muted">
                    {section.text[lang]}
                  </p>
                </section>
              ))}
            </div>

            <div className="mt-12 rounded-2xl border border-gold/35 bg-gold/[0.06] p-5">
              <p className="text-[11px] leading-6 text-muted">
                {lang === "hi"
                  ? "यह वेबसाइट कार्ड नंबर, PIN, OTP अथवा नेटबैंकिंग लॉगिन जैसी संवेदनशील भुगतान जानकारी एकत्र नहीं करती। सेवा एवं दान पृष्ठ पर केवल आश्रम की आधिकारिक UPI ID व बैंक खाता विवरण प्रदर्शित हैं और रसीद हेतु नाम व ईमेल प्राप्त किया जाता है।"
                  : "This website never collects sensitive payment credentials such as card numbers, PINs, OTPs or netbanking logins. The Donation page only displays the Ashram's official UPI ID and bank details, and records your name and email to generate your seva receipt."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

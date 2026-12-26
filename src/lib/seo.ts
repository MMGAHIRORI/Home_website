import type { Metadata } from "next";
import type { Lang, Localized, SiteSettings } from "./types";
import { ashram, settings as defaultSettings, siteUrl } from "./site";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${clean === "/" ? "" : clean}`;
}

export function localizedUrl(lang: Lang, path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return absoluteUrl(`/${lang}${clean}`);
}

interface PageMetadataInput {
  lang: Lang;
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  noIndex?: boolean;
}

export function pageMetadata({
  lang,
  title,
  description,
  path = "/",
  image = "/brand/og-cover.jpg",
  type = "website",
  noIndex = false,
}: PageMetadataInput): Metadata {
  const url = localizedUrl(lang, path);
  const imageUrl = absoluteUrl(image);
  const siteName = ashram.name[lang];
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: url,
      languages: {
        hi: localizedUrl("hi", path),
        en: localizedUrl("en", path),
        "x-default": localizedUrl("hi", path),
      },
    },
    openGraph: {
      type,
      url,
      title: fullTitle,
      description,
      siteName: ashram.name[lang],
      locale: lang === "hi" ? "hi_IN" : "en_IN",
      alternateLocale: lang === "hi" ? "en_IN" : "hi_IN",
      images: [
        {
          url: imageUrl,
          ...(image === "/brand/og-cover.jpg" ? {width:1200,height:630} : {}),
          alt: ashram.name[lang],
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export function t(lang: Lang, value: Localized): string {
  return value[lang];
}

export function organizationSchema(
  lang: Lang,
  siteSettings: SiteSettings = defaultSettings,
) {
  const socials: string[] = [
    siteSettings.socials.youtube,
    siteSettings.socials.facebook,
    siteSettings.socials.instagram,
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@type": ["HinduTemple", "Organization"],
    "@id": `${siteUrl}/#ashram`,
    name: ashram.name[lang],
    alternateName: ashram.name[lang === "hi" ? "en" : "hi"],
    description:
      lang === "hi"
        ? "महर्षि मंगल गिरि आश्रम, अहिरोरी, हरदोई, उत्तर प्रदेश — दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव और सेवा का पावन केंद्र।"
        : "Maharshi Mangal Giri Ashram, Ahirori, Hardoi, Uttar Pradesh — a sacred centre for darshan, puja, yagya, Shivpuran Katha, religious festivals and seva.",
    url: localizedUrl(lang, "/"),
    logo: absoluteUrl("/brand/icon-512.png"),
    image: absoluteUrl("/brand/og-cover.jpg"),
    telephone: siteSettings.phoneHref,
    email: siteSettings.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ahirori",
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "Place",
      name: lang === "hi" ? "अहिरोरी, हरदोई, उत्तर प्रदेश" : "Ahirori, Hardoi, Uttar Pradesh",
    },
    knowsLanguage: ["hi", "en"],
    sameAs: socials,
  };
}

export function websiteSchema(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: localizedUrl(lang, "/"),
    name: ashram.name[lang],
    inLanguage: lang === "hi" ? "hi-IN" : "en-IN",
    publisher: { "@id": `${siteUrl}/#ashram` },
  };
}

export function breadcrumbSchema(
  lang: Lang,
  items: { name: string; path?: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: localizedUrl(lang, item.path) } : {}),
    })),
  };
}

export function serviceSchema(
  lang: Lang,
  service: { name: string; description: string; slug: string },
) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    serviceType: service.name,
    provider: {
      "@type": "HinduTemple",
      "@id": `${siteUrl}/#ashram`,
      name: ashram.name[lang],
      url: localizedUrl(lang, "/"),
    },
    areaServed: {
      "@type": "Place",
      name:
        lang === "hi"
          ? "अहिरोरी, हरदोई, उत्तर प्रदेश"
          : "Ahirori, Hardoi, Uttar Pradesh",
    },
    url: localizedUrl(lang, `/services/${service.slug}`),
  };
}

export function faqSchema(
  faqs: { question: string; answer: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function articleSchema(input: {
  lang: Lang;
  title: string;
  description: string;
  path: string;
  publishedAt?: string | null;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: input.title,
    description: input.description,
    inLanguage: input.lang === "hi" ? "hi-IN" : "en-IN",
    mainEntityOfPage: localizedUrl(input.lang, input.path),
    ...(input.publishedAt
      ? {
          datePublished: input.publishedAt,
          dateModified: input.publishedAt,
        }
      : {}),
    ...(input.image ? { image: [absoluteUrl(input.image)] } : {}),
    publisher: {
      "@type": "Organization",
      "@id": `${siteUrl}/#ashram`,
      name: ashram.name[input.lang],
    },
  };
}

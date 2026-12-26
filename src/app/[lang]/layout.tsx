import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import "@fontsource/noto-sans-devanagari/devanagari-500.css";
import "@fontsource/noto-sans-devanagari/devanagari-600.css";
import "@fontsource/noto-sans-devanagari/devanagari-700.css";
import "@fontsource/noto-serif-devanagari/devanagari-500.css";
import "@fontsource/noto-serif-devanagari/devanagari-600.css";
import "@fontsource/noto-serif-devanagari/devanagari-700.css";
import "../globals.css";

import { Analytics } from "@/components/Analytics";
import { ashram, siteUrl } from "@/lib/site";
import { assertLang } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: "hi" }, { lang: "en" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = assertLang(rawLang);
  const name = ashram.name[lang];
  const title =
    lang === "hi"
      ? `${name} | अहिरोरी, हरदोई, उत्तर प्रदेश`
      : `${name} | Ahirori, Hardoi, Uttar Pradesh`;
  const description =
    lang === "hi"
      ? "महर्षि मंगल गिरि आश्रम, अहिरोरी (हरदोई) की आधिकारिक वेबसाइट। दर्शन, पूजा, यज्ञ, शिवपुराण कथा, धार्मिक उत्सव, भंडारा एवं सेवा की जानकारी।"
      : "The official website of Maharshi Mangal Giri Ashram, Ahirori (Hardoi). Information on darshan, puja, yagya, Shivpuran Katha, festivals, bhandara and seva.";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: "%s",
    },
    description,
    applicationName: name,
    generator: "Next.js",
    referrer: "origin-when-cross-origin",
    keywords: [
      "Maharshi Mangal Giri Ashram",
      "महर्षि मंगल गिरि आश्रम",
      "Maharshi Mangal Giri Ashram Ahirori",
      "Mahant Divyagiri Ji Maharaj",
      "Ahirori Ashram",
      "Maharshi Mangal Giri Ashram Hardoi",
      "अहिरोरी आश्रम",
      "हरदोई आश्रम",
      "Shivpuran Katha Ahirori",
      "Bhandara Ahirori",
    ],
    authors: [{ name }],
    creator: name,
    publisher: name,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        hi: "/hi",
        en: "/en",
        "x-default": "/hi",
      },
    },
    openGraph: {
      type: "website",
      locale: lang === "hi" ? "hi_IN" : "en_IN",
      alternateLocale: lang === "hi" ? "en_IN" : "hi_IN",
      url: `/${lang}`,
      siteName: name,
      title,
      description,
      images: [
        {
          url: "/brand/og-cover.jpg",
          width: 1200,
          height: 630,
          alt: name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/brand/og-cover.jpg"],
    },
    icons: {
      icon: [
        { url: "/brand/favicon.ico", type: "image/x-icon" },
        { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: [{ url: "/brand/apple-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: ["/brand/favicon.ico"],
    },
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: name, statusBarStyle: "default" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    verification: {
      google: "DvT9a81Xs9V1OzpNhCOKqFstismPilB1qUg7D8q_n3M",
    },
    formatDetection: { telephone: true, email: true, address: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF8EA" },
    { media: "(prefers-color-scheme: dark)", color: "#702B2B" },
  ],
  colorScheme: "light",
};

export default async function LanguageLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (rawLang !== "hi" && rawLang !== "en") notFound();
  const lang = assertLang(rawLang);

  return (
    <html lang={lang} className={`lang-${lang}`}>
      <body className="min-h-screen bg-cream text-ink">
        <a href="#main" className="skip-link">
          {lang === "hi" ? "मुख्य सामग्री पर जाएँ" : "Skip to main content"}
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

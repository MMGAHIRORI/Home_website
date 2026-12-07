import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { Footer } from "@/components/Footer";
import { FloatingActions } from "@/components/FloatingActions";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { getSiteSettings } from "@/lib/content-fetch";
import { organizationSchema, websiteSchema } from "@/lib/seo";
import { assertLang } from "@/lib/utils";

export const revalidate = 60;

export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (rawLang !== "hi" && rawLang !== "en") notFound();
  const lang = assertLang(rawLang);
  const siteSettings = await getSiteSettings(lang);

  return (
    <div className="flex min-h-screen flex-col">
      <Header lang={lang} siteSettings={siteSettings} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer lang={lang} siteSettings={siteSettings} />
      <FloatingActions lang={lang} siteSettings={siteSettings} />
      <JsonLd data={[organizationSchema(lang, siteSettings), websiteSchema(lang)]} />
    </div>
  );
}

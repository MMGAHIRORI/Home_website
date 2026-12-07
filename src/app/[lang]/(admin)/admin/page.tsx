import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AdminApp } from "@/components/admin/AdminApp";
import { buildAdminSeed } from "@/lib/admin/seed";
import { assertLang } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Administration",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function AdminPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (rawLang !== "hi" && rawLang !== "en") notFound();
  const lang = assertLang(rawLang);

  return (
    <AdminApp
      lang={lang}
      supabaseUrl={process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? ""}
      supabaseAnonKey={process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? ""}
      seed={buildAdminSeed()}
      allowLocalPreview={process.env.NODE_ENV !== "production"}
    />
  );
}

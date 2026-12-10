import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AdminApp } from "@/components/admin/AdminApp";
import { getAdminAuthState } from "@/lib/admin/auth";
import { buildAdminSeed } from "@/lib/admin/seed";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";
import { assertLang } from "@/lib/utils";

export const dynamic = "force-dynamic";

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

  const auth = await getAdminAuthState();

  // Server-side gate. The proxy is only an optimistic first pass; this is the
  // authoritative check and is repeated for every dashboard request.
  if (auth.configured) {
    if (!auth.user) redirect(`/${lang}/admin/login`);
    if (!auth.isAdmin) redirect(`/${lang}/admin/login`);
  }

  return (
    <AdminApp
      lang={lang}
      supabaseUrl={supabaseUrl}
      supabaseKey={supabasePublishableKey}
      seed={buildAdminSeed()}
      allowLocalPreview={process.env.NODE_ENV !== "production"}
      serverAuthorized={auth.configured && auth.isAdmin}
      initialEmail={auth.user?.email}
      initialUserId={auth.user?.id}
      serverRole={auth.role ?? undefined}
    />
  );
}

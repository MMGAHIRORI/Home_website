import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { signOutAction } from "@/lib/admin/actions";
import { getAdminAuthState } from "@/lib/admin/auth";
import { ashram, localizedPath } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { assertLang } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administrator sign in",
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

export default async function AdminLoginPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (rawLang !== "hi" && rawLang !== "en") notFound();
  const lang = assertLang(rawLang);

  const auth = await getAdminAuthState();

  // Already signed in with an allow-listed account: no need to show the form.
  if (auth.user && auth.isAdmin) {
    redirect(`/${lang}/admin`);
  }

  const text =
    lang === "hi"
      ? {
          eyebrow: "सुरक्षित प्रशासन",
          title: "प्रशासक साइन इन",
          intro:
            "यह क्षेत्र केवल अधिकृत प्रशासकों के लिए है। अपने Supabase खाते से साइन इन करें।",
          back: "वेबसाइट पर लौटें",
          panelTitle: "पहुँच नियंत्रण",
          panelPoints: [
            "Supabase Auth द्वारा सत्यापित लॉगिन",
            "Row Level Security से सुरक्षित डेटा",
            "हर अनुरोध पर सर्वर-साइड सत्र जाँच",
            "केवल allow-list में शामिल खाते",
          ],
          notConfiguredTitle: "Supabase कॉन्फ़िगर नहीं है",
          notConfiguredBody:
            "लॉगिन उपलब्ध नहीं है क्योंकि Supabase पर्यावरण चर सेट नहीं हैं। कृपया साइट व्यवस्थापक से संपर्क करें।",
          notAdminTitle: "यह खाता अधिकृत नहीं है",
          notAdminBody:
            "आप साइन इन हैं, लेकिन यह खाता प्रशासक allow-list में नहीं है। कृपया साइन आउट करके अधिकृत खाते से प्रयास करें।",
          signOut: "साइन आउट करें",
          helpTitle: "खाता नहीं है?",
          helpBody:
            "प्रशासक खाते Supabase Dashboard → Authentication में बनाए जाते हैं और public.admin_users तालिका में जोड़े जाते हैं।",
        }
      : {
          eyebrow: "Secure administration",
          title: "Administrator sign in",
          intro:
            "This area is for authorised administrators only. Sign in with your Supabase account.",
          back: "Back to website",
          panelTitle: "Access control",
          panelPoints: [
            "Login verified by Supabase Auth",
            "Data protected by Row Level Security",
            "Server-side session check on every request",
            "Allow-listed administrator accounts only",
          ],
          notConfiguredTitle: "Supabase is not configured",
          notConfiguredBody:
            "Sign-in is unavailable because the Supabase environment variables are missing. Please contact the site administrator.",
          notAdminTitle: "This account is not authorised",
          notAdminBody:
            "You are signed in, but this account is not on the administrator allow-list. Please sign out and use an authorised account.",
          signOut: "Sign out",
          helpTitle: "Need an account?",
          helpBody:
            "Administrator accounts are created in Supabase Dashboard → Authentication and then added to the public.admin_users table.",
        };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-cream">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at 12% 10%, rgba(197, 150, 62, 0.14), transparent 40%), radial-gradient(circle at 88% 88%, rgba(112, 43, 43, 0.10), transparent 42%)",
        }}
      />

      <header className="relative z-10 border-b border-line/70 bg-cream/80 backdrop-blur-sm">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href={localizedPath(lang)} className="flex items-center gap-3">
            <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-gold/50">
              <Image
                unoptimized src="/brand/favicon.ico"
                alt=""
                fill
                sizes="40px"
                className="object-cover"
              />
            </span>
            <span>
              <span className="block text-[9px] uppercase tracking-[0.22em] text-saffron-deep">
                {text.eyebrow}
              </span>
              <span className="block font-heading text-[15px] font-semibold leading-tight text-maroon">
                {ashram.name[lang]}
              </span>
            </span>
          </Link>

          <Link
            href={localizedPath(lang)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-[10px] font-medium text-muted transition-colors hover:border-gold hover:text-maroon"
          >
            <ArrowLeft className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            {text.back}
          </Link>
        </div>
      </header>

      <main id="main" className="relative z-10 flex flex-1 items-center px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-line bg-cream-light shadow-soft lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="relative hidden overflow-hidden bg-maroon p-9 text-cream lg:flex lg:flex-col">
            <div
              className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-gold/25"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full border border-gold/20"
              aria-hidden="true"
            />
            <div className="relative flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-light">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <p className="text-[10px] uppercase tracking-[0.24em] text-gold-light">
                {text.panelTitle}
              </p>
            </div>
            <ul className="relative mt-10 space-y-5">
              {text.panelPoints.map((point) => (
                <li key={point} className="flex items-start gap-3 text-[12px] leading-6 text-cream/85">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-light" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="relative mt-auto pt-12">
              <p className="font-heading text-[18px] font-medium leading-relaxed text-cream/90">
                {lang === "hi"
                  ? "सेवा, सत्य और सुरक्षा के साथ आश्रम का डिजिटल संचालन।"
                  : "Serving the Ashram digitally with care, truth and security."}
              </p>
            </div>
          </aside>

          <section className="p-6 sm:p-9 lg:p-11">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-saffron-deep">
              <LockKeyhole className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>

            <h1 className="mt-5 font-heading text-2xl font-semibold text-maroon sm:text-[28px]">
              {text.title}
            </h1>
            <p className="mt-2 max-w-md text-[12px] leading-6 text-muted">
              {text.intro}
            </p>

            <div className="mt-7">
              {!isSupabaseConfigured ? (
                <div className="rounded-2xl border border-gold/35 bg-cream p-5">
                  <p className="flex items-center gap-2 font-heading text-[15px] font-semibold text-maroon">
                    <AlertTriangle className="h-4 w-4 text-saffron-deep" strokeWidth={1.7} aria-hidden="true" />
                    {text.notConfiguredTitle}
                  </p>
                  <p className="mt-2 text-[11px] leading-6 text-muted">
                    {text.notConfiguredBody}
                  </p>
                </div>
              ) : auth.user && !auth.isAdmin ? (
                <div className="rounded-2xl border border-maroon/20 bg-maroon/[0.04] p-5">
                  <p className="flex items-center gap-2 font-heading text-[15px] font-semibold text-maroon">
                    <AlertTriangle className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                    {text.notAdminTitle}
                  </p>
                  <p className="mt-2 text-[11px] leading-6 text-muted">
                    {text.notAdminBody}
                  </p>
                  {auth.user.email && (
                    <p className="mt-3 rounded-lg border border-line bg-cream px-3 py-2 text-[10px] text-muted">
                      {auth.user.email}
                    </p>
                  )}
                  <form action={signOutAction} className="mt-4">
                    <input type="hidden" name="lang" value={lang} />
                    <button
                      type="submit"
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-maroon px-5 text-[11px] font-medium text-cream transition-colors hover:bg-maroon-deep"
                    >
                      <KeyRound className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                      {text.signOut}
                    </button>
                  </form>
                </div>
              ) : (
                <AdminLoginForm lang={lang} />
              )}
            </div>

            <div className="mt-7 border-t border-line pt-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-gold-dark">
                {text.helpTitle}
              </p>
              <p className="mt-1.5 text-[10px] leading-5 text-muted/80">
                {text.helpBody}
              </p>
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 pb-6 text-center text-[10px] text-muted/60">
        {ashram.name[lang]} · {lang === "hi" ? "अहिरोरी, हरदोई" : "Ahirori, Hardoi"}
      </footer>
    </div>
  );
}

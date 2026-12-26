"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import type { Lang } from "@/lib/types";
import { ashram, localizedPath } from "@/lib/site";
import type { AdminRole } from "@/lib/admin/auth";
import { createLocalAdapter } from "@/lib/admin/local-adapter";
import { createSupabaseAdapter } from "@/lib/admin/supabase-adapter";
import type { AdminSeed } from "@/lib/admin/seed";
import { createSupabaseBrowserClient } from "@/lib/supabase/auth-browser";
import { AdminDashboard } from "./AdminDashboard";

type Stage = "loading" | "login" | "checking" | "ready" | "unauthorized" | "error";

interface AdminAppProps {
  lang: Lang;
  supabaseUrl: string;
  supabaseKey: string;
  seed: AdminSeed;
  allowLocalPreview: boolean;
  serverAuthorized?: boolean;
  initialEmail?: string;
  initialUserId?: string;
  serverRole?: AdminRole;
}

function AdminTopbar({
  lang,
  email,
  onSignOut,
}: {
  lang: Lang;
  email?: string;
  onSignOut?: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-cream/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-gold/50">
            <Image unoptimized src="/brand/favicon.ico" alt="" fill sizes="40px" className="object-cover" />
          </span>
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-saffron-deep">
              {lang === "hi" ? "प्रशासन" : "Administration"}
            </p>
            <p className="font-heading text-[15px] font-semibold leading-tight text-maroon">
              {ashram.name[lang]}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={localizedPath(lang)}
            className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-2 text-[10px] font-medium text-muted transition-colors hover:border-gold hover:text-maroon sm:inline-flex"
          >
            <ArrowLeft className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            {lang === "hi" ? "वेबसाइट" : "View website"}
          </Link>
          {email && (
            <span className="hidden max-w-[12rem] truncate text-[10px] text-muted/70 md:block">
              {email}
            </span>
          )}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-maroon/20 px-3 py-2 text-[10px] font-medium text-maroon transition-colors hover:border-maroon hover:bg-cream-deep"
            >
              <LogOut className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
              {lang === "hi" ? "साइन आउट" : "Sign out"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function LoginRedirect({ lang }: { lang: Lang }) {
  useEffect(() => {
    window.location.replace(`/${lang}/admin/login`);
  }, [lang]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream text-muted">
      <Loader2 className="h-6 w-6 animate-spin text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
      <p className="text-[11px]">
        {lang === "hi"
          ? "सुरक्षित साइन-इन पृष्ठ पर भेजा जा रहा है…"
          : "Redirecting to the secure sign-in page…"}
      </p>
    </div>
  );
}

function SetupNotice({
  lang,
  localPreviewBlocked,
}: {
  lang: Lang;
  localPreviewBlocked?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <AdminTopbar lang={lang} />
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-3xl">
          <div className="rounded-3xl border border-gold/35 bg-cream-light p-7 shadow-soft sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-saffron-deep">
              <AlertTriangle className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-heading text-2xl font-semibold text-maroon sm:text-3xl">
              {lang === "hi" ? "Supabase अभी कॉन्फ़िगर नहीं है" : "Supabase is not configured yet"}
            </h1>
            <p className="mt-3 max-w-2xl text-[13px] leading-7 text-muted">
              {localPreviewBlocked
                ? lang === "hi"
                  ? "उत्पादन में सुरक्षित प्रशासन के लिए Supabase आवश्यक है। स्थानीय ड्राफ्ट पूर्वावलोकन उत्पादन में बंद है।"
                  : "Supabase is required for secure administration in production. The local draft preview is disabled in production."
                : lang === "hi"
                  ? "प्रशासन के लिए Supabase URL, anon key और SQL schema आवश्यक हैं। इस समय कोई डेटा छिपकर सहेजा नहीं जा रहा है।"
                  : "Administration requires a Supabase URL, anon key and the SQL schema. No data is being saved behind the scenes right now."}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-cream p-5">
                <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                  {lang === "hi" ? "आवश्यक वातावरण" : "Required environment"}
                </p>
                <ul className="mt-3 space-y-2 text-[11px] leading-5 text-muted">
                  <li><code className="rounded bg-cream-deep px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code></li>
                  <li><code className="rounded bg-cream-deep px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code></li>
                  <li><code className="rounded bg-cream-deep px-1.5 py-0.5">SUPABASE_SERVICE_ROLE_KEY</code> <span className="text-muted/60">(server only)</span></li>
                </ul>
              </div>
              <div className="rounded-2xl border border-line bg-cream p-5">
                <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dark">
                  {lang === "hi" ? "सेटअप" : "Setup"}
                </p>
                <ol className="mt-3 space-y-2 text-[11px] leading-5 text-muted">
                  <li>1. {lang === "hi" ? "Supabase प्रोजेक्ट बनाएँ।" : "Create a Supabase project."}</li>
                  <li>2. {lang === "hi" ? "supabase/schema.sql चलाएँ।" : "Run supabase/schema.sql."}</li>
                  <li>3. {lang === "hi" ? "प्रशासक उपयोगकर्ता जोड़ें।" : "Add an administrator user."}</li>
                  <li>4. {lang === "hi" ? "पर्यावरण चर सेट करके पुनः बनाएँ।" : "Set env vars and rebuild."}</li>
                </ol>
              </div>
            </div>

            <p className="mt-6 flex items-start gap-2 text-[10px] leading-5 text-muted/70">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {lang === "hi"
                ? "Service role key कभी ब्राउज़र में न भेजें। पूरा विवरण README.md में उपलब्ध है।"
                : "Never send the service role key to the browser. Full instructions are available in README.md."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminApp({
  lang,
  supabaseUrl,
  supabaseKey,
  seed,
  allowLocalPreview,
  serverAuthorized = false,
  initialEmail,
  initialUserId,
  serverRole,
}: AdminAppProps) {
  const configured = Boolean(supabaseUrl && supabaseKey);
  const supabase = useMemo(
    () => (configured ? createSupabaseBrowserClient(supabaseUrl, supabaseKey) : null),
    [configured, supabaseUrl, supabaseKey],
  );
  const localAdapter = useMemo(() => createLocalAdapter(seed), [seed]);
  const [identity, setIdentity] = useState<{userId:string; role:AdminRole} | null>(null);
  const remoteAdapter = useMemo(
    () =>
      supabase
        ? createSupabaseAdapter(supabase, {
            userId: initialUserId ?? identity?.userId ?? null,
            role: serverRole ?? identity?.role ?? null,
          })
        : null,
    [supabase, initialUserId, serverRole, identity],
  );

  const [session, setSession] = useState<Session | null>(null);
  const [stage, setStage] = useState<Stage>(
    configured ? (serverAuthorized ? "ready" : "loading") : "ready",
  );
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!supabase || serverAuthorized) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (!data.session) setStage("login");
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) setStage("login");
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, serverAuthorized]);

  useEffect(() => {
    if (!supabase || !session || serverAuthorized) return;
    let active = true;
    setStage("checking");
    setAuthError("");
    supabase
      .from("admin_users")
      .select("user_id,role")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthError(error.message);
          setStage("error");
          return;
        }
        setIdentity(data ? {userId:data.user_id, role:data.role} : null);
        setStage(data ? "ready" : "unauthorized");
      });
    return () => {
      active = false;
    };
  }, [supabase, session, serverAuthorized]);

  useEffect(() => {
    if (!configured && !allowLocalPreview) setStage("ready");
  }, [configured, allowLocalPreview]);

  const email = initialEmail ?? session?.user.email;

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setStage("login");
    window.location.replace(`/${lang}/admin/login`);
  };

  if (!configured) {
    if (!allowLocalPreview) {
      return <SetupNotice lang={lang} localPreviewBlocked />;
    }
    return (
      <AdminDashboard
        lang={lang}
        adapter={localAdapter}
        localPreview
        seed={seed}
        header={<AdminTopbar lang={lang} />}
      />
    );
  }

  if (stage === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="flex flex-col items-center gap-3 text-muted">
          <Loader2 className="h-6 w-6 animate-spin text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
          <p className="text-[11px]">{lang === "hi" ? "प्रमाणीकरण जाँचा जा रहा है…" : "Checking authentication…"}</p>
        </div>
      </div>
    );
  }

  if (!serverAuthorized && (stage === "login" || !session)) {
    return <LoginRedirect lang={lang} />;
  }

  if (stage === "checking") {
    return (
      <div className="flex min-h-screen flex-col bg-cream">
        <AdminTopbar lang={lang} email={email} onSignOut={handleSignOut} />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted">
          <Loader2 className="h-6 w-6 animate-spin text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
          <p className="text-[11px]">{lang === "hi" ? "प्रशासक पहुँच जाँची जा रही है…" : "Checking administrator access…"}</p>
        </div>
      </div>
    );
  }

  if (stage === "unauthorized" || stage === "error") {
    return (
      <div className="flex min-h-screen flex-col bg-cream">
        <AdminTopbar lang={lang} email={email} onSignOut={handleSignOut} />
        <div className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-xl rounded-3xl border border-maroon/20 bg-cream-light p-7 shadow-soft sm:p-9">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-maroon/20 bg-maroon/[0.05] text-maroon">
              <AlertTriangle className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-heading text-2xl font-semibold text-maroon">
              {stage === "unauthorized"
                ? lang === "hi" ? "इस खाते के पास प्रशासक पहुँच नहीं है" : "This account is not an administrator"
                : lang === "hi" ? "प्रशासक पहुँच जाँची नहीं जा सकी" : "Administrator access could not be verified"}
            </h1>
            <p className="mt-3 text-[12px] leading-7 text-muted">
              {stage === "unauthorized"
                ? lang === "hi"
                  ? "कृपया Supabase में public.admin_users तालिका में इस उपयोगकर्ता की प्रविष्टि जोड़ें।"
                  : "Please add this user to the public.admin_users table in Supabase."
                : lang === "hi"
                  ? "तालिका अथवा RLS नीति उपलब्ध नहीं हो सकती। supabase/schema.sql चलाया गया है या नहीं जाँचें।"
                  : "The table or RLS policy may be missing. Check that supabase/schema.sql has been applied."}
            </p>
            {authError && (
              <pre className="mt-4 overflow-x-auto rounded-xl border border-line bg-cream p-3 text-[10px] leading-5 text-muted">
                {authError}
              </pre>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-10 items-center gap-2 rounded-full bg-maroon px-5 text-[11px] font-medium text-cream hover:bg-maroon-deep"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "साइन आउट" : "Sign out"}
              </button>
              <Link
                href={localizedPath(lang)}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-5 text-[11px] font-medium text-muted hover:border-gold hover:text-maroon"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "वेबसाइट पर जाएँ" : "Back to website"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminDashboard
      lang={lang}
      adapter={remoteAdapter!}
      seed={seed}
      email={email}
      header={<AdminTopbar lang={lang} email={email} onSignOut={handleSignOut} />}
    />
  );
}

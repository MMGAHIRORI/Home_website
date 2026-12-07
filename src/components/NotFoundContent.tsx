"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Home, Mail, Sparkles } from "lucide-react";
import { ui } from "@/lib/ui";
import { localizedPath } from "@/lib/site";

export function NotFoundContent() {
  const pathname = usePathname();
  const lang = pathname?.startsWith("/en") ? "en" : "hi";

  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden bg-cream py-20">
      <div
        className="pointer-events-none absolute inset-0 opacity-50 [background:repeating-conic-gradient(from_0deg_at_72%_28%,rgba(214,166,79,0.14)_0deg_1deg,transparent_1deg_10deg)] [mask-image:radial-gradient(circle_at_72%_28%,black,transparent_55%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-gold/20"
        aria-hidden="true"
      />
      <div className="container-shell relative">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-cream-light text-maroon">
            <span className="font-heading text-2xl" aria-hidden="true">
              ॐ
            </span>
          </span>
          <p className="mt-6 text-[10px] uppercase tracking-[0.3em] text-saffron-deep">
            {lang === "hi" ? "त्रुटि 404" : "Error 404"}
          </p>
          <p
            className="mt-3 font-heading text-[clamp(4rem,15vw,8rem)] leading-none tracking-tight text-gold/35"
            aria-hidden="true"
          >
            404
          </p>
          <h1 className="mt-2 text-balance font-heading text-3xl font-semibold leading-tight text-maroon sm:text-4xl">
            {ui.errors.notFoundTitle[lang]}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[14px] leading-8 text-muted">
            {ui.errors.notFoundText[lang]}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={localizedPath(lang)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-maroon px-6 text-[12px] font-medium text-cream transition-colors hover:bg-maroon-deep"
            >
              <Home className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              {ui.errors.backHome[lang]}
            </Link>
            <Link
              href={localizedPath(lang, "/contact")}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon/25 px-6 text-[12px] font-medium text-maroon transition-colors hover:border-maroon hover:bg-cream-deep"
            >
              <Mail className="h-4 w-4 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
              {ui.common.contactUs[lang]}
            </Link>
          </div>
          <p className="mt-8 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.18em] text-muted/60">
            <Sparkles className="h-3 w-3 text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
            {lang === "hi"
              ? "महर्षि मंगल गिरि आश्रम, अहिरोरी"
              : "Maharshi Mangal Giri Ashram, Ahirori"}
          </p>
          <Link
            href={localizedPath(lang, "/about")}
            className="mt-4 inline-flex items-center gap-2 text-[11px] text-muted underline decoration-gold/40 underline-offset-4 hover:text-maroon"
          >
            <ArrowLeft className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            {lang === "hi" ? "आश्रम परिचय देखें" : "Explore the Ashram"}
          </Link>
        </div>
      </div>
    </section>
  );
}

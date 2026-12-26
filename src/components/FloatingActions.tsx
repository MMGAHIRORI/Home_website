"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import type { Lang, SiteSettings } from "@/lib/types";
import { ui } from "@/lib/ui";
import { cn } from "@/lib/utils";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.08-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47s1.06 2.87 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.33 4.96L2 22l5.26-1.38a9.86 9.86 0 0 0 4.77 1.22h.01c5.46 0 9.91-4.45 9.91-9.91A9.86 9.86 0 0 0 19.05 4.9 9.84 9.84 0 0 0 12.04 2Zm0 18.13a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.17 8.17 0 0 1-1.25-4.37c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.26.86 5.81 2.42a8.16 8.16 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23Z" />
    </svg>
  );
}

export function FloatingActions({
  lang,
  siteSettings,
}: {
  lang: Lang;
  siteSettings: SiteSettings;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 650);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const whatsappMessage =
    lang === "hi"
      ? "नमस्ते, महर्षि मंगल गिरि आश्रम के बारे में जानकारी चाहिए।"
      : "Namaste, I would like information about Maharshi Mangal Giri Ashram.";

  return (
    <div className="site-floats fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2.5 print:hidden sm:bottom-7 sm:right-6">
      <a
        href={`${siteSettings.whatsappHref}?text=${encodeURIComponent(whatsappMessage)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-12 w-12 items-center justify-center rounded-full bg-[#1f8f56] text-white shadow-[0_14px_30px_-14px_rgba(31,143,86,0.9)] transition-transform duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-deep focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        aria-label={ui.common.whatsapp[lang]}
        title={ui.common.whatsapp[lang]}
      >
        <WhatsAppIcon className="h-6 w-6" />
        <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-full bg-maroon-deep px-3 py-1.5 text-[10px] text-cream opacity-0 shadow-card transition-opacity duration-200 group-hover:opacity-100 sm:block">
          {ui.common.whatsapp[lang]}
        </span>
      </a>
      <button
        type="button"
        onClick={handleTop}
        tabIndex={visible ? 0 : -1}
        aria-hidden={!visible}
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full border border-line bg-cream text-maroon shadow-card transition-all duration-300 hover:border-gold hover:bg-cream-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
          visible
            ? "pointer-events-auto visible translate-y-0 opacity-100"
            : "pointer-events-none invisible translate-y-2 opacity-0",
        )}
        aria-label={ui.common.backToTop[lang]}
        title={ui.common.backToTop[lang]}
      >
        <ArrowUp className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getSiteSettings } from "@/lib/content-fetch";
import {
  localizedPath,
  mapsLink,
  whatsappLink,
} from "@/lib/site";
import { ui } from "@/lib/ui";

export async function AshramContactCard({
  lang,
  title,
  note,
  className = "",
}: {
  lang: Lang;
  title?: string;
  note?: string;
  className?: string;
}) {
  const siteSettings = await getSiteSettings(lang);
  return (
    <aside
      className={`overflow-hidden rounded-3xl border border-gold/30 bg-maroon-deep text-cream shadow-soft ${className}`}
    >
      <div className="border-b border-cream/10 px-6 pb-5 pt-6">
        <p className="text-[9px] uppercase tracking-[0.24em] text-gold-light">
          {title ?? (lang === "hi" ? "आश्रम से संपर्क" : "Contact the Ashram")}
        </p>
        <p className="mt-3 font-heading text-xl font-semibold leading-snug text-cream">
          {lang === "hi" ? "आगमन से पूर्व जानकारी दें" : "Please inform us before visiting"}
        </p>
        {note && (
          <p className="mt-3 text-[11px] leading-6 text-cream/55">{note}</p>
        )}
      </div>
      <div className="space-y-0 px-6 py-2">
        <a
          href={`tel:${siteSettings.phoneHref}`}
          className="flex items-center gap-3 border-b border-cream/10 py-3.5 text-[12px] text-cream/80 transition-colors hover:text-gold-light"
        >
          <Phone className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.7} aria-hidden="true" />
          <span className="flex-1">{siteSettings.phone}</span>
          <span className="text-[9px] uppercase tracking-[0.16em] text-cream/35">
            {ui.common.callNow[lang]}
          </span>
        </a>
        <a
          href={`mailto:${siteSettings.email}`}
          className="flex items-center gap-3 border-b border-cream/10 py-3.5 text-[12px] text-cream/80 transition-colors hover:text-gold-light"
        >
          <Mail className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.7} aria-hidden="true" />
          <span className="flex-1 break-all">{siteSettings.email}</span>
        </a>
        <a
          href={whatsappLink(
            lang === "hi"
              ? "नमस्ते, आश्रम के बारे में जानकारी चाहिए।"
              : "Namaste, I would like information about the Ashram.",
            siteSettings,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 border-b border-cream/10 py-3.5 text-[12px] text-cream/80 transition-colors hover:text-gold-light"
        >
          <MessageCircle className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.7} aria-hidden="true" />
          <span className="flex-1">{ui.common.whatsapp[lang]}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-cream/35" strokeWidth={1.7} aria-hidden="true" />
        </a>
        <p className="flex items-start gap-3 py-3.5 text-[11px] leading-6 text-cream/60">
          <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" strokeWidth={1.7} aria-hidden="true" />
          {siteSettings.address[lang]}
        </p>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-cream/10 px-6 py-5">
        <Link
          href={localizedPath(lang, "/contact")}
          className="inline-flex min-h-9 items-center gap-2 rounded-full bg-gold px-4 text-[10px] font-medium text-maroon-deep transition-colors hover:bg-gold-light"
        >
          {ui.common.contactAshram[lang]}
        </Link>
        <a
          href={mapsLink(siteSettings)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-cream/25 px-4 text-[10px] font-medium text-cream/80 transition-colors hover:border-gold hover:text-gold-light"
        >
          {ui.common.directions[lang]}
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}

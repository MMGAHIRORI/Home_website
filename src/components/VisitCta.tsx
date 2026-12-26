import Link from "next/link";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import type { Lang } from "@/lib/types";
import { getSiteSettings } from "@/lib/content-fetch";
import { localizedPath, mapsLink } from "@/lib/site";
import { ui } from "@/lib/ui";

export async function VisitCta({
  lang,
  title,
  text,
  primaryLabel,
  secondaryLabel,
}: {
  lang: Lang;
  title?: string;
  text?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
}) {
  const siteSettings = await getSiteSettings(lang);
  return (
    <section className="relative overflow-hidden border-t border-gold/20 bg-maroon-deep py-14 text-cream sm:py-20">
      <div
        className="pointer-events-none absolute inset-0 opacity-25 [background:repeating-conic-gradient(from_0deg_at_85%_15%,rgba(214,166,79,0.28)_0deg_1deg,transparent_1deg_10deg)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full border border-gold/15"
        aria-hidden="true"
      />
      <div className="container-shell relative grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
        <div>
          <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.24em] text-gold-light">
            <MapPin className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
            {siteSettings.locationLine[lang]}
          </p>
          {(siteSettings.darshan || siteSettings.aarti) && (
            <div className="mt-4 text-sm leading-7">
              {siteSettings.darshan && <p>{lang === "hi" ? "दर्शन (IST)" : "Darshan (IST)"} · {siteSettings.darshan[lang]}</p>}
              {siteSettings.aarti && <p>{lang === "hi" ? "आरती (IST)" : "Aarti (IST)"} · {siteSettings.aarti[lang]}</p>}
            </div>
          )}
          <h2 className="mt-4 max-w-2xl text-balance font-heading text-3xl font-semibold leading-tight text-cream sm:text-4xl">
            {title ??
              (lang === "hi"
                ? "आश्रम पधारने से पूर्व संपर्क करें"
                : "Please contact the Ashram before visiting")}
          </h2>
          <p className="mt-4 max-w-xl text-[13px] leading-7 text-cream/60">
            {text ??
              (lang === "hi"
                ? "दर्शन, पूजा अथवा किसी धार्मिक अवसर की योजना के लिए हमसे फोन, ईमेल अथवा व्हाट्सऐप पर संपर्क करें।"
                : "For darshan, puja or any religious occasion, please reach us by phone, email or WhatsApp.")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link
            href={localizedPath(lang, "/contact")}
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-6 text-[12px] font-medium text-maroon-deep transition-colors hover:bg-gold-light"
          >
            {primaryLabel ?? ui.common.contactAshram[lang]}
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </Link>
          <a
            href={`tel:${siteSettings.phoneHref}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-cream/30 px-6 text-[12px] font-medium text-cream transition-colors hover:border-gold hover:text-gold-light"
          >
            <Phone className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            {secondaryLabel ?? siteSettings.phone}
          </a>
        </div>
      </div>
      <div className="container-shell relative mt-8">
        <a
          href={mapsLink(siteSettings)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-[10px] text-cream/45 underline decoration-gold/30 underline-offset-4 transition-colors hover:text-gold-light"
        >
          <MapPin className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
          {ui.common.directions[lang]} — Google Maps
        </a>
      </div>
    </section>
  );
}

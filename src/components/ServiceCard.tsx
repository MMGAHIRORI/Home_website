import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Lang, Service } from "@/lib/types";
import { localizedPath } from "@/lib/site";
import { ui } from "@/lib/ui";
import { ServiceIcon } from "./ServiceIcon";

export function ServiceCard({
  lang,
  service,
  index,
}: {
  lang: Lang;
  service: Service;
  index?: number;
}) {
  const otherTitle = lang === "hi" ? service.englishTitle : service.title.hi;

  return (
    <Link
      href={localizedPath(lang, `/services/${service.slug}`)}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-cream-light p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:p-7"
    >
      <span
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full border border-gold/15 transition-transform duration-700 group-hover:scale-110"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full border border-gold/10"
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/35 bg-gold/10 text-saffron-deep transition-colors duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-maroon-deep">
          <ServiceIcon name={service.icon} className="h-5 w-5" />
        </span>
        {typeof index === "number" && (
          <span className="font-heading text-[11px] tracking-[0.2em] text-gold-dark/50">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <h3 className="relative mt-5 font-heading text-[22px] font-semibold leading-snug text-maroon">
        {service.title[lang]}
      </h3>
      <p className="relative mt-0.5 text-[10px] uppercase tracking-[0.18em] text-gold-dark/80">
        {otherTitle}
      </p>
      <p className="relative mt-3 flex-1 text-[13px] leading-6 text-muted">
        {service.short[lang]}
      </p>
      <span className="relative mt-6 inline-flex items-center gap-2 text-[11px] font-medium text-maroon">
        {ui.common.viewDetails[lang]}
        <ArrowRight
          className="h-3.5 w-3.5 text-gold-dark transition-transform duration-300 group-hover:translate-x-1"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

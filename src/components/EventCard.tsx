import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import type { AshramEvent, Lang } from "@/lib/types";
import { localizedPath } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import { ServiceIcon } from "./ServiceIcon";

function eventIcon(event: AshramEvent) {
  if (event.slug.includes("bhandara")) return "bhandara" as const;
  if (event.slug.includes("katha")) return "katha" as const;
  return "festival" as const;
}

export function EventCard({
  lang,
  event,
  featured = false,
}: {
  lang: Lang;
  event: AshramEvent;
  featured?: boolean;
}) {
  const date = formatDate(event.dateISO, lang);
  return (
    <Link
      href={localizedPath(lang, `/events/${event.slug}`)}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-cream-light p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:p-7"
    >
      <div
        className="pointer-events-none absolute right-0 top-0 h-28 w-28 rounded-bl-[5rem] bg-gradient-to-bl from-gold/15 to-transparent"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-[10px] font-medium tracking-wide text-saffron-deep">
          <CalendarDays className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
          {date || event.dateNote[lang]}
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-saffron-deep">
          <ServiceIcon name={eventIcon(event)} className="h-4 w-4" />
        </span>
      </div>
      {event.registrationOpen && event.dateISO && event.status === "upcoming" && (
        <span className="mt-4 text-sm font-semibold text-[#27623a]">{lang === "hi" ? "पंजीकरण खुला है" : "Registration open"}</span>
      )}
      <h3
        className={
          featured
            ? "relative mt-6 font-heading text-[26px] font-semibold leading-snug text-maroon"
            : "relative mt-6 font-heading text-[22px] font-semibold leading-snug text-maroon"
        }
      >
        {event.title[lang]}
      </h3>
      <p className="relative mt-3 flex-1 text-[13px] leading-6 text-muted">
        {event.summary[lang]}
      </p>
      <div className="relative mt-6 flex items-center justify-between gap-4 border-t border-line/80 pt-4">
        <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
          <span className="truncate">{event.location[lang]}</span>
        </span>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-maroon transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.7}
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

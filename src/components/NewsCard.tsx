import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";
import type { Lang, NewsItem } from "@/lib/types";
import { localizedPath } from "@/lib/site";
import { formatDate, readingTime } from "@/lib/utils";
import { ui } from "@/lib/ui";

export function NewsCard({
  lang,
  item,
  featured = false,
}: {
  lang: Lang;
  item: NewsItem;
  featured?: boolean;
}) {
  const date = formatDate(item.publishedAt, lang);
  return (
    <Link
      href={localizedPath(lang, `/news/${item.slug}`)}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-cream-light p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/70 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:p-7"
    >
      <div
        className="pointer-events-none absolute -right-6 -top-8 h-28 w-28 rounded-full border border-gold/10"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-saffron-deep">
          <Bell className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
          {item.category[lang]}
        </span>
        <span className="text-[10px] text-muted/70">
          {date || readingTime(item.body[lang], lang)}
        </span>
      </div>
      <h3
        className={
          featured
            ? "relative mt-5 font-heading text-[25px] font-semibold leading-snug text-maroon"
            : "relative mt-5 font-heading text-[21px] font-semibold leading-snug text-maroon"
        }
      >
        {item.title[lang]}
      </h3>
      <p className="relative mt-3 flex-1 text-[13px] leading-6 text-muted">
        {item.excerpt[lang]}
      </p>
      <span className="relative mt-6 inline-flex items-center gap-2 border-t border-line/80 pt-4 text-[11px] font-medium text-maroon">
        {ui.common.readMore[lang]}
        <ArrowRight
          className="h-3.5 w-3.5 text-gold-dark transition-transform duration-300 group-hover:translate-x-1"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

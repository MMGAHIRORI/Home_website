"use client";

import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/lib/types";
import { Temple } from "@/content/temples";
import { localizedPath } from "@/lib/site";
import { ui } from "@/lib/ui";
import { cn } from "@/lib/utils";

export function TempleCard({
  lang,
  temple,
  isMain = false,
}: {
  lang: Lang;
  temple: Temple;
  isMain?: boolean;
}) {
  const hasImage = Boolean(temple.image);
  const featuredLabel =
    lang === "hi" ? "मुख्य मंदिर" : "Main Temple";

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-line bg-cream-deep shadow-soft transition-all duration-500 hover:shadow-[0_20px_40px_-12px_rgba(112,43,43,0.18)]",
        isMain
          ? "bg-maroon-deep text-cream border-maroon/30"
          : "",
      )}
    >
      <div className="relative overflow-hidden aspect-[4/5] sm:aspect-[3/4] bg-cream-light">
        {hasImage ? (
          <Image
            src={temple.image!}
            alt={temple.imageAlt?.[lang] ?? temple.name[lang]}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            priority={isMain}
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center text-center p-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-cream-light text-gold-dark">
              <span className="text-2xl" aria-hidden="true">
                ॐ
              </span>
            </div>
            <p className="text-[10px] leading-5 text-muted/70 max-w-xs">
              {ui.common.photoComingSoon[lang]}
            </p>
          </div>
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-maroon-deep/60 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
        {isMain && (
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-gold bg-gold px-3 py-1 text-[10px] font-semibold text-maroon-deep">
            {temple.category[lang]}
          </span>
        )}
      </div>

      <div className={cn("mt-5 p-4 sm:p-5", isMain ? "bg-maroon-deep" : "")}>
        {isMain && (
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.24em] text-saffron-deep">
            {featuredLabel}
          </p>
        )}
        <h3
          className={cn(
            "font-heading font-semibold leading-snug",
            isMain ? "text-3xl text-cream sm:text-4xl" : "text-xl text-maroon sm:text-2xl",
          )}
        >
          {temple.name[lang]}
        </h3>
        <p className={cn("mt-2 text-[11px] leading-6", isMain ? "text-gold-light/90" : "text-muted")}>
          {temple.description[lang]}
        </p>

        {temple.details && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {temple.details.darshan && (
              <div className="rounded-xl border border-line/40 bg-cream/[0.05] p-3 text-center">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted/70">
                  {lang === "hi" ? "दर्शन समय" : "Darshan"}
                </p>
                <p className="mt-1 text-[12px] font-semibold text-maroon">
                  {temple.details.darshan[lang]}
                </p>
              </div>
            )}
            {temple.details.aarti && (
              <div className="rounded-xl border border-line/40 bg-cream/[0.05] p-3 text-center">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted/70">
                  {lang === "hi" ? "संध्या आरती" : "Evening Aarti"}
                </p>
                <p className="mt-1 text-[12px] font-semibold text-maroon">
                  {temple.details.aarti[lang]}
                </p>
              </div>
            )}
          </div>
        )}

        {!isMain && (
          <Link
            href={localizedPath(lang, `/temples/${temple.slug}`)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-maroon/20 bg-maroon/10 px-3.5 py-1.5 text-[11px] font-medium text-maroon transition-colors hover:bg-maroon hover:text-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {ui.common.viewDetails[lang]}
            <span aria-hidden="true"> →</span>
          </Link>
        )}
      </div>
    </article>
  );
}

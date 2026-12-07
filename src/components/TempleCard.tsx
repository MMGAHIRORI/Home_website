"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Temple } from "@/content/temples";
import type { Lang } from "@/lib/types";
import { localizedPath } from "@/lib/site";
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
  const featuredLabel = lang === "hi" ? "मुख्य मंदिर" : "Main Temple";

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-18px_rgba(74,28,28,0.28)]",
        isMain
          ? "border-maroon/30 bg-maroon-deep text-cream"
          : "border-line bg-cream-light",
      )}
    >
      {hasImage ? (
        <div className="relative aspect-[4/3] overflow-hidden bg-cream-deep">
          <Image
            src={temple.image!}
            alt={temple.imageAlt?.[lang] ?? temple.name[lang]}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/55 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-gold/70 bg-cream/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-maroon backdrop-blur-sm">
            {temple.category[lang]}
          </span>
          {isMain && (
            <span className="absolute right-3 top-3 z-10 rounded-full border border-gold bg-gold px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-maroon-deep">
              {featuredLabel}
            </span>
          )}
        </div>
      ) : (
        <div className="relative flex h-32 items-center justify-center overflow-hidden border-b border-line/70 bg-cream-deep/70">
          <div
            className="absolute inset-0 opacity-[0.45] [background:repeating-conic-gradient(from_0deg_at_50%_50%,rgba(214,166,79,0.22)_0deg_1deg,transparent_1deg_10deg)]"
            aria-hidden="true"
          />
          <div
            className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
            aria-hidden="true"
          />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-cream/80 font-heading text-2xl text-gold-dark shadow-sm">
            ॐ
          </span>
          {isMain && (
            <span className="absolute right-3 top-3 rounded-full border border-gold bg-gold px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-maroon-deep">
              {featuredLabel}
            </span>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p
          className={cn(
            "text-[9px] font-medium uppercase tracking-[0.22em]",
            isMain ? "text-gold-light" : "text-saffron-deep",
          )}
        >
          {temple.category[lang]}
        </p>
        <h3
          className={cn(
            "mt-2 font-heading font-semibold leading-snug",
            isMain ? "text-2xl text-cream sm:text-3xl" : "text-xl text-maroon sm:text-[1.35rem]",
          )}
        >
          {temple.name[lang]}
        </h3>
        {lang === "hi" && (
          <p
            className={cn(
              "mt-1.5 text-[10px] uppercase tracking-[0.16em]",
              isMain ? "text-cream/50" : "text-muted/65",
            )}
          >
            {temple.englishName}
          </p>
        )}
        <p
          className={cn(
            "mt-3 line-clamp-4 text-[12px] leading-6",
            isMain ? "text-cream/70" : "text-muted",
          )}
        >
          {temple.description[lang]}
        </p>

        {temple.details && (temple.details.darshan || temple.details.aarti) && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {temple.details.darshan && (
              <div
                className={cn(
                  "rounded-xl border p-3 text-center",
                  isMain
                    ? "border-cream/15 bg-cream/[0.06]"
                    : "border-line/80 bg-cream/70",
                )}
              >
                <p
                  className={cn(
                    "text-[8px] uppercase tracking-[0.18em]",
                    isMain ? "text-cream/45" : "text-muted/65",
                  )}
                >
                  {lang === "hi" ? "दर्शन" : "Darshan"}
                </p>
                <p
                  className={cn(
                    "mt-1 text-[11px] font-semibold",
                    isMain ? "text-cream" : "text-maroon",
                  )}
                >
                  {temple.details.darshan[lang]}
                </p>
              </div>
            )}
            {temple.details.aarti && (
              <div
                className={cn(
                  "rounded-xl border p-3 text-center",
                  isMain
                    ? "border-cream/15 bg-cream/[0.06]"
                    : "border-line/80 bg-cream/70",
                )}
              >
                <p
                  className={cn(
                    "text-[8px] uppercase tracking-[0.18em]",
                    isMain ? "text-cream/45" : "text-muted/65",
                  )}
                >
                  {lang === "hi" ? "आरती" : "Aarti"}
                </p>
                <p
                  className={cn(
                    "mt-1 text-[11px] font-semibold",
                    isMain ? "text-cream" : "text-maroon",
                  )}
                >
                  {temple.details.aarti[lang]}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-auto pt-5">
          <Link
            href={localizedPath(lang, `/temples/${temple.slug}`)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
              isMain
                ? "border-gold/40 text-gold-light hover:bg-gold hover:text-maroon-deep"
                : "border-maroon/20 bg-maroon/[0.04] text-maroon hover:bg-maroon hover:text-cream",
            )}
          >
            {lang === "hi" ? "मंदिर विवरण" : "Temple details"}
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

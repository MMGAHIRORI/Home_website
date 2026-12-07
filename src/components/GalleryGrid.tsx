"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Images,
  X,
} from "lucide-react";
import type { GalleryCategory, GalleryItem, Lang } from "@/lib/types";
import { galleryCategories, galleryPage } from "@/content/gallery";
import { ui } from "@/lib/ui";
import { cn } from "@/lib/utils";

export function GalleryGrid({
  lang,
  items,
  preview = false,
  limit,
}: {
  lang: Lang;
  items: GalleryItem[];
  preview?: boolean;
  limit?: number;
}) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | "all">("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const counts = useMemo(() => {
    const result = new Map<GalleryCategory | "all", number>();
    result.set("all", items.length);
    for (const category of galleryCategories) {
      if (category.key === "all") continue;
      result.set(
        category.key,
        items.filter((item) => item.category === category.key).length,
      );
    }
    return result;
  }, [items]);

  const visibleItems = useMemo(() => {
    const filtered =
      activeCategory === "all"
        ? items
        : items.filter((item) => item.category === activeCategory);
    return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
  }, [activeCategory, items, limit]);

  useEffect(() => {
    if (activeIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (visibleItems.length < 2) return;
      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === null ? null : (current + 1) % visibleItems.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === null
            ? null
            : (current - 1 + visibleItems.length) % visibleItems.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, visibleItems.length]);

  useEffect(() => {
    setActiveIndex(null);
  }, [activeCategory]);

  const activeItem = activeIndex !== null ? visibleItems[activeIndex] : null;

  return (
    <div>
      {!preview && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={lang === "hi" ? "गैलरी श्रेणियाँ" : "Gallery categories"}>
          {galleryCategories.map((category) => {
            const count = counts.get(category.key) ?? 0;
            return (
              <button
                key={category.key}
                type="button"
                onClick={() => setActiveCategory(category.key)}
                aria-pressed={activeCategory === category.key}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
                  activeCategory === category.key
                    ? "border-maroon bg-maroon text-cream"
                    : "border-line bg-cream-light text-muted hover:border-gold hover:text-maroon",
                )}
              >
                {category.label[lang]}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[9px]",
                    activeCategory === category.key
                      ? "bg-cream/15 text-cream/80"
                      : "bg-cream-deep text-muted/70",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div className="flex min-h-52 flex-col items-center justify-center rounded-3xl border border-dashed border-gold/40 bg-cream-deep/40 px-6 py-12 text-center">
          <Images className="h-7 w-7 text-gold-dark" strokeWidth={1.4} aria-hidden="true" />
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">
            {galleryPage.emptyCategory[lang]}
          </p>
        </div>
      ) : preview ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {visibleItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "group relative overflow-hidden rounded-2xl border border-line bg-cream-deep text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
                index === 0
                  ? "col-span-2 row-span-2 md:col-span-2 md:row-span-2"
                  : "aspect-square",
              )}
              aria-label={`${lang === "hi" ? "छायाचित्र खोलें" : "Open image"}: ${item.caption[lang]}`}
            >
              <Image
                src={item.src}
                alt={item.alt[lang]}
                fill
                sizes={index === 0 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
                className={cn(
                  "object-cover transition-transform duration-700 group-hover:scale-[1.04]",
                  index === 0 ? "object-top" : "object-center",
                )}
                priority={index === 0}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-maroon-deep/75 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-95" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4">
                <span className="line-clamp-2 text-[10px] leading-4 text-cream/90 sm:text-[11px]">
                  {item.caption[lang]}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cream/30 bg-maroon-deep/40 text-cream opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {visibleItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-line bg-cream-deep text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              aria-label={`${lang === "hi" ? "छायाचित्र खोलें" : "Open image"}: ${item.caption[lang]}`}
            >
              <Image
                src={item.src}
                alt={item.alt[lang]}
                width={item.width}
                height={item.height}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                priority={index === 0}
                className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-maroon-deep/80 via-maroon-deep/5 to-transparent opacity-75 transition-opacity duration-300 group-hover:opacity-95" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                <span>
                  <span className="block text-[9px] uppercase tracking-[0.2em] text-gold-light">
                    {galleryCategories.find((c) => c.key === item.category)?.label[lang]}
                  </span>
                  <span className="mt-1 line-clamp-2 text-[11px] leading-5 text-cream/90">
                    {item.caption[lang]}
                  </span>
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cream/30 bg-maroon-deep/40 text-cream opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-maroon-deep/95 p-4 backdrop-blur-sm sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption[lang]}
          onClick={() => setActiveIndex(null)}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 bg-maroon-deep/60 text-cream transition-colors hover:border-gold hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:right-6 sm:top-6"
            aria-label={ui.common.close[lang]}
          >
            <X className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
          </button>

          {visibleItems.length > 1 && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setActiveIndex((activeIndex - 1 + visibleItems.length) % visibleItems.length);
            }}
            className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/20 bg-maroon-deep/50 text-cream transition-colors hover:border-gold hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:left-6"
            aria-label={ui.common.previous[lang]}
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
          </button>
          )}

          <div
            className="flex max-h-[88vh] w-full max-w-6xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative flex max-h-[76vh] w-full items-center justify-center overflow-hidden rounded-2xl">
              <Image
                src={activeItem.src}
                alt={activeItem.alt[lang]}
                width={activeItem.width}
                height={activeItem.height}
                sizes="(max-width: 768px) 100vw, 85vw"
                className="max-h-[76vh] w-auto rounded-xl object-contain"
                priority
              />
            </div>
            <div className="mt-5 flex max-w-3xl flex-col items-center text-center">
              <p className="text-[11px] leading-6 text-cream/80">
                {activeItem.caption[lang]}
              </p>
              <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-gold-light/70">
                {activeIndex + 1} / {visibleItems.length}
              </p>
            </div>
          </div>

          {visibleItems.length > 1 && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setActiveIndex((activeIndex + 1) % visibleItems.length);
            }}
            className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/20 bg-maroon-deep/50 text-cream transition-colors hover:border-gold hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:right-6"
            aria-label={ui.common.next[lang]}
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
          </button>
          )}
        </div>
      )}
    </div>
  );
}

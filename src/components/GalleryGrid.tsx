"use client";

import { useLite } from "./VisitorMedia";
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

function isWideBanner(item: GalleryItem): boolean {
  return item.width > 0 && item.height > 0 && item.width / item.height > 2.1;
}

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
  const lite = useLite(true);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | "all">("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const openLightbox = (index: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setActiveIndex(index);
  };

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
    if (activeIndex === null) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }
    wasOpenRef.current = true;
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
        <div
          className="mb-9 flex flex-wrap items-center gap-2.5"
          role="group"
          aria-label={lang === "hi" ? "गैलरी श्रेणियाँ" : "Gallery categories"}
        >
          {galleryCategories.map((category) => {
            const count = counts.get(category.key) ?? 0;
            const selected = activeCategory === category.key;
            return (
              <button
                key={category.key}
                type="button"
                onClick={() => setActiveCategory(category.key)}
                aria-pressed={selected}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-[12px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
                  selected
                    ? "border-maroon bg-maroon text-cream shadow-sm"
                    : "border-line bg-cream-light text-muted hover:border-gold hover:bg-cream hover:text-maroon",
                )}
              >
                <span>{category.label[lang]}</span>
                <span
                  className={cn(
                    "inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                    selected
                      ? "bg-cream/20 text-cream"
                      : "bg-cream-deep text-muted/80",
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
        <div className="flex min-h-56 flex-col items-center justify-center rounded-3xl border border-dashed border-gold/40 bg-cream-deep/40 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/30 bg-cream-light text-gold-dark">
            <Images className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">
            {galleryPage.emptyCategory[lang]}
          </p>
        </div>
      ) : preview ? (
        <div
          className={cn(
            "grid gap-4 sm:gap-5",
            visibleItems.length === 1
              ? "grid-cols-1"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-12",
          )}
        >
          {visibleItems.map((item, index) => {
            const isHeroTile = index === 0 && visibleItems.length > 1;
            const categoryLabel =
              galleryCategories.find((c) => c.key === item.category)?.label[lang];

            return (
              <button
                key={item.id}
                type="button"
                onClick={(event) => openLightbox(index, event.currentTarget)}
                className={cn(
                  "group relative overflow-hidden rounded-3xl border border-line bg-cream-deep text-left shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
                  visibleItems.length === 1
                    ? "aspect-[16/9] max-h-[28rem] w-full"
                    : isHeroTile
                      ? "aspect-[4/3] sm:col-span-2 lg:col-span-7 lg:row-span-2 lg:aspect-auto lg:min-h-[29rem]"
                      : "aspect-[4/3] lg:col-span-5 lg:aspect-[16/10]",
                )}
                aria-label={`${lang === "hi" ? "छायाचित्र खोलें" : "Open image"}: ${item.caption[lang]}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt[lang]}
                  fill
                  sizes={lite ? "192px" : isHeroTile
                      ? "(max-width: 1024px) 100vw, 58vw"
                      : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 38vw"
                  }
                  className={cn(
                    "object-cover transition-transform duration-700 group-hover:scale-[1.04]",
                    item.category === "mahant" ? "object-top" : "object-center",
                  )}
                  priority={index === 0}
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-maroon-deep/90 via-maroon-deep/20 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-6">
                  <span className="min-w-0">
                    {categoryLabel && (
                      <span className="mb-1.5 inline-block rounded-full border border-gold/35 bg-maroon-deep/60 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-gold-light backdrop-blur-sm">
                        {categoryLabel}
                      </span>
                    )}
                    <span className="block line-clamp-2 text-[13px] font-medium leading-5 text-cream sm:text-[14px]">
                      {item.caption[lang]}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/30 bg-maroon-deep/50 text-cream backdrop-blur-sm transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-maroon-deep">
                    <Expand className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, index) => {
            const wide = isWideBanner(item);
            const categoryLabel =
              galleryCategories.find((c) => c.key === item.category)?.label[lang];

            return (
              <button
                key={item.id}
                type="button"
                onClick={(event) => openLightbox(index, event.currentTarget)}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-3xl border border-line bg-cream-light text-left shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-gold/75 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
                  wide && "sm:col-span-2 lg:col-span-3",
                )}
                aria-label={`${lang === "hi" ? "छायाचित्र खोलें" : "Open image"}: ${item.caption[lang]}`}
              >
                <div
                  className={cn(
                    "relative w-full overflow-hidden bg-cream-deep",
                    wide
                      ? "aspect-[21/6] min-h-[9.5rem] sm:min-h-[12rem]"
                      : "aspect-[4/3]",
                  )}
                >
                  <Image
                    src={item.src}
                    alt={item.alt[lang]}
                    fill
                    sizes={lite ? "192px" : wide
                        ? "(max-width: 1280px) 95vw, 75rem"
                        : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    }
                    priority={!lite && index < 2}
                    className={cn(
                      "transition-transform duration-700 group-hover:scale-[1.03]",
                      wide
                        ? "object-contain p-2 sm:p-4"
                        : item.category === "mahant"
                          ? "object-cover object-top"
                          : "object-cover object-center",
                    )}
                  />
                  <span
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-maroon-deep/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                  {categoryLabel && (
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center rounded-full border border-gold/50 bg-cream/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-maroon shadow-sm backdrop-blur-sm">
                      {categoryLabel}
                    </span>
                  )}
                  <span className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-cream/40 bg-maroon-deep/65 text-cream opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                    <Expand className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between border-t border-line/70 px-5 py-4 sm:px-6">
                  <p className="line-clamp-2 text-[13px] font-medium leading-6 text-maroon transition-colors group-hover:text-saffron-deep">
                    {item.caption[lang]}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-muted/80">
                    <Expand className="h-3 w-3 text-gold-dark" strokeWidth={1.8} aria-hidden="true" />
                    {lang === "hi" ? "बड़ा चित्र देखें" : "View full photograph"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-maroon-deep/95 p-4 backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.caption[lang]}
          onClick={() => setActiveIndex(null)}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/25 bg-maroon-deep/70 text-cream transition-colors hover:border-gold hover:bg-gold hover:text-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:right-6 sm:top-6"
            aria-label={ui.common.close[lang]}
          >
            <X className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </button>

          {visibleItems.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setActiveIndex(
                  (activeIndex - 1 + visibleItems.length) % visibleItems.length,
                );
              }}
              className="absolute left-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/25 bg-maroon-deep/70 text-cream transition-colors hover:border-gold hover:bg-gold hover:text-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:left-6"
              aria-label={ui.common.previous[lang]}
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}

          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col items-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative flex max-h-[72vh] w-full items-center justify-center overflow-hidden rounded-2xl border border-gold/30 bg-black/25 p-2 shadow-2xl">
              <Image
                src={activeItem.src}
                alt={activeItem.alt[lang]}
                width={activeItem.width}
                height={activeItem.height}
                sizes={lite ? "360px" : "(max-width: 768px) 95vw, 85vw"}
                className="max-h-[68vh] w-auto max-w-full rounded-xl object-contain"
                priority
              />
            </div>
            <div className="mt-5 flex max-w-2xl flex-col items-center text-center">
              <span className="rounded-full border border-gold/30 bg-cream/[0.08] px-3 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-gold-light">
                {galleryCategories.find((c) => c.key === activeItem.category)?.label[lang]}
              </span>
              <p className="mt-2.5 text-[13px] leading-6 text-cream/90 sm:text-[14px]">
                {activeItem.caption[lang]}
              </p>
              <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.22em] text-gold-light/70">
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
              className="absolute right-2 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/25 bg-maroon-deep/70 text-cream transition-colors hover:border-gold hover:bg-gold hover:text-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:right-6"
              aria-label={ui.common.next[lang]}
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

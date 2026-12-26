import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/lib/types";
import { ashram, localizedPath } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Logo({
  lang,
  light = false,
  compact = false,
}: {
  lang: Lang;
  light?: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      href={localizedPath(lang)}
      className="group flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-cream"
      aria-label={`${ashram.name[lang]} — ${lang === "hi" ? "मुख्य पृष्ठ" : "Home"}`}
    >
      <span
        className={cn(
          "relative shrink-0 overflow-hidden rounded-full ring-1 ring-gold/50 transition-transform duration-500 group-hover:scale-[1.03]",
          compact ? "h-11 w-11" : "h-12 w-12 sm:h-14 sm:w-14",
        )}
      >
        <Image
          unoptimized src="/brand/favicon.ico"
          alt=""
          fill
          sizes="56px"
          className="object-cover"
          priority
        />
      </span>
      <span className="min-w-0">
        <span
          className={cn(
            "block font-heading font-semibold leading-tight tracking-tight",
            light ? "text-cream" : "text-maroon",
            compact ? "text-[15px]" : "text-[17px] sm:text-[19px]",
          )}
        >
          {lang === "hi" ? "महर्षि मंगल गिरि आश्रम" : "Maharshi Mangal Giri Ashram"}
        </span>
        <span
          className={cn(
            "mt-1 block text-[10px] uppercase tracking-[0.22em]",
            light ? "text-gold-light" : "text-muted",
            lang === "hi" && "tracking-[0.13em] normal-case",
          )}
        >
          {lang === "hi"
            ? "अहिरोरी • हरदोई • उत्तर प्रदेश"
            : "Ahirori • Hardoi • Uttar Pradesh"}
        </span>
      </span>
    </Link>
  );
}

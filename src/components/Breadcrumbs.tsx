import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { Lang, BreadcrumbItem } from "@/lib/types";
import { localizedPath } from "@/lib/site";
import { ui } from "@/lib/ui";
import { cn } from "@/lib/utils";

export function Breadcrumbs({
  lang,
  items,
  light = false,
  className,
}: {
  lang: Lang;
  items: BreadcrumbItem[];
  light?: boolean;
  className?: string;
}) {
  return (
    <nav
      aria-label={lang === "hi" ? "ब्रेडक्रम्ब" : "Breadcrumb"}
      className={cn("flex flex-wrap items-center gap-1.5 text-[11px]", className)}
    >
      <Link
        href={localizedPath(lang)}
        className={cn(
          "inline-flex items-center gap-1.5 transition-colors",
          light ? "text-cream/65 hover:text-gold-light" : "text-muted hover:text-saffron-deep",
        )}
      >
        <Home className="h-3 w-3" aria-hidden="true" />
        {ui.common.home[lang]}
      </Link>
      {items.map((item, index) => (
        <span key={`${item.label.en}-${index}`} className="inline-flex items-center gap-1.5">
          <ChevronRight
            className={cn("h-3 w-3", light ? "text-cream/35" : "text-gold-dark/50")}
            aria-hidden="true"
          />
          {item.href ? (
            <Link
              href={localizedPath(lang, item.href)}
              className={cn(
                "transition-colors",
                light ? "text-cream/65 hover:text-gold-light" : "text-muted hover:text-saffron-deep",
              )}
            >
              {item.label[lang]}
            </Link>
          ) : (
            <span
              className={cn(light ? "text-gold-light" : "text-maroon")}
              aria-current="page"
            >
              {item.label[lang]}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

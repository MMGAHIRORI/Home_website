import type { ReactNode } from "react";
import type { Lang, BreadcrumbItem } from "@/lib/types";
import { localizedPath } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "./JsonLd";
import { Breadcrumbs } from "./Breadcrumbs";
import { Ornament } from "./Ornament";
import { cn } from "@/lib/utils";

export function PageHero({
  lang,
  eyebrow,
  title,
  description,
  breadcrumbs,
  children,
  className,
}: {
  lang: Lang;
  eyebrow: string;
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  children?: ReactNode;
  className?: string;
}) {
  const schemaItems = [
    {
      name: lang === "hi" ? "मुख्य पृष्ठ" : "Home",
      path: "/",
    },
    ...breadcrumbs.map((item) => ({
      name: item.label[lang],
      path: item.href || "/",
    })),
  ];

  return (
    <>
      <JsonLd data={breadcrumbSchema(lang, schemaItems)} />
      <section
        className={cn(
          "relative overflow-hidden border-b border-line/80 bg-cream-deep pb-14 pt-10 sm:pb-20 sm:pt-14",
          className,
        )}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.5] [background:repeating-conic-gradient(from_0deg_at_78%_12%,rgba(214,166,79,0.12)_0deg_1deg,transparent_1deg_10deg)] [mask-image:radial-gradient(circle_at_78%_12%,black,transparent_52%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-gold/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-8 -top-16 h-56 w-56 rounded-full border border-gold/15"
          aria-hidden="true"
        />
        <div className="container-shell relative">
          <Breadcrumbs lang={lang} items={breadcrumbs} />
          <div className="mt-10 max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-gold/70" aria-hidden="true" />
              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-saffron-deep">
                {eyebrow}
              </p>
            </div>
            <h1 className="mt-5 max-w-4xl text-balance font-heading text-display-md font-semibold tracking-tight text-maroon">
              {title}
            </h1>
            {description && (
              <p className="mt-6 max-w-3xl text-[15px] leading-8 text-muted sm:text-base">
                {description}
              </p>
            )}
            {children}
          </div>
          <Ornament className="mt-12 justify-start opacity-80" />
        </div>
      </section>
    </>
  );
}

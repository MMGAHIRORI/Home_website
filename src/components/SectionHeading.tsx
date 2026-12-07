import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { SectionOrnament } from "./Ornament";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  actionLabel,
  align = "left",
  light = false,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: string;
  actionLabel?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            "mb-4 flex items-center gap-3",
            align === "center" && "justify-center",
          )}
        >
          <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
          <p
            className={cn(
              "text-[11px] font-medium uppercase tracking-[0.28em]",
              light ? "text-gold-light" : "text-saffron-deep",
              align === "center" && "tracking-[0.24em]",
            )}
          >
            {eyebrow}
          </p>
        </div>
      )}
      <h2
        className={cn(
          "text-balance font-heading text-3xl font-semibold leading-[1.2] tracking-tight sm:text-4xl lg:text-[2.75rem]",
          light ? "text-cream" : "text-maroon",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 max-w-2xl text-[15px] leading-7",
            light ? "text-cream/75" : "text-muted",
            align === "center" && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
      {action && actionLabel && (
        <div className={cn("mt-6", align === "center" && "flex justify-center")}>
          <Link
            href={action}
            className={cn(
              "group inline-flex items-center gap-2 text-sm font-medium underline decoration-gold/50 decoration-1 underline-offset-[6px] transition-colors hover:text-saffron-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-4",
              light ? "text-gold-light hover:text-cream" : "text-maroon",
            )}
          >
            {actionLabel}
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </Link>
        </div>
      )}
      {align === "left" && <SectionOrnament className="mt-6" />}
    </div>
  );
}

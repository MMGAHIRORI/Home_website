import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "gold" | "light" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "border border-maroon bg-maroon text-cream shadow-card hover:border-maroon-deep hover:bg-maroon-deep",
  secondary:
    "border border-maroon/30 bg-transparent text-maroon hover:border-maroon hover:bg-cream-deep",
  gold:
    "border border-gold-dark/40 bg-gradient-to-b from-gold-light to-gold text-maroon-deep shadow-gold hover:from-gold hover:to-gold-dark",
  light:
    "border border-cream/40 bg-cream text-maroon hover:border-gold hover:bg-cream-light",
  ghost:
    "border border-transparent text-maroon hover:bg-cream-deep/80",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 py-2 text-[12px]",
  md: "min-h-11 px-5 py-2.5 text-[13px]",
  lg: "min-h-12 px-6 py-3 text-[14px]",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  external = false,
  showArrow = true,
  className,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  external?: boolean;
  showArrow?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const content = (
    <>
      <span>{children}</span>
      {showArrow &&
        (external ? (
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden="true" />
        ))}
    </>
  );

  const classes = cn(
    "group inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
    variants[variant],
    sizes[size],
    className,
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        aria-label={ariaLabel}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} aria-label={ariaLabel}>
      {content}
    </Link>
  );
}

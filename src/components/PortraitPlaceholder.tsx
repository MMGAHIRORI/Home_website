import { Camera, Sparkles } from "lucide-react";
import type { Lang } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PortraitPlaceholder({
  lang,
  title,
  text,
  className,
}: {
  lang: Lang;
  title: string;
  text: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex h-full min-h-[24rem] flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-gold/30 bg-cream-deep px-6 py-14 text-center sm:min-h-[30rem]",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60 [background:repeating-conic-gradient(from_0deg_at_50%_18%,rgba(214,166,79,0.16)_0deg_1deg,transparent_1deg_11deg)] [mask-image:radial-gradient(circle_at_50%_18%,black,transparent_55%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-6 rounded-[1.6rem] border border-gold/20"
        aria-hidden="true"
      />
      <span className="relative flex h-24 w-24 items-center justify-center rounded-full border border-gold/40 bg-cream text-maroon shadow-soft">
        <span className="font-heading text-4xl" aria-hidden="true">
          ॐ
        </span>
        <span
          className="absolute inset-2 rounded-full border border-gold/25"
          aria-hidden="true"
        />
      </span>
      <div className="relative mt-8 flex items-center gap-2 text-[8px] uppercase tracking-[0.24em] text-gold-dark">
        <Sparkles className="h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
        {lang === "hi" ? "शीघ्र" : "Coming soon"}
      </div>
      <h2 className="relative mt-3 max-w-xs font-heading text-2xl font-semibold leading-snug text-maroon">
        {title}
      </h2>
      <p className="relative mt-4 max-w-xs text-[11px] leading-6 text-muted">
        {text}
      </p>
      <span className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
        <Camera className="h-3 w-3 text-gold-dark" strokeWidth={1.6} aria-hidden="true" />
        {lang === "hi" ? "आधिकारिक छायाचित्र" : "Official photograph"}
      </span>
    </div>
  );
}

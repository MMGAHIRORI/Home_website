import { cn } from "@/lib/utils";

export function Ornament({
  className,
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  const line = light ? "bg-gold/45" : "bg-gold/50";
  const text = light ? "text-gold-light" : "text-gold-dark";
  return (
    <div
      className={cn("flex items-center justify-center gap-3", className)}
      aria-hidden="true"
    >
      <span className={cn("h-px w-12 sm:w-20", line)} />
      <span className={cn("text-[11px] tracking-[0.4em]", text)}>✦</span>
      <span className={cn("h-px w-12 sm:w-20", line)} />
    </div>
  );
}

export function SectionOrnament({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)} aria-hidden="true">
      <span className="h-px w-8 bg-gold/60" />
      <span className="h-1.5 w-1.5 rotate-45 border border-gold/80" />
      <span className="h-px w-8 bg-gold/60" />
    </div>
  );
}

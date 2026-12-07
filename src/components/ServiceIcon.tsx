import {
  BookOpen,
  CalendarDays,
  Crown,
  Eye,
  Flame,
  Flower2,
  HeartHandshake,
  Repeat2,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import type { ServiceIcon as ServiceIconName } from "@/lib/types";
import { cn } from "@/lib/utils";

const icons = {
  darshan: Eye,
  puja: Flower2,
  yagya: Flame,
  katha: BookOpen,
  festival: Sparkles,
  bhandara: UtensilsCrossed,
  gadi: Crown,
  vivaah: HeartHandshake,
  jaap: Repeat2,
} as const;

export function ServiceIcon({
  name,
  className,
  strokeWidth = 1.5,
}: {
  name: ServiceIconName;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = icons[name] ?? CalendarDays;
  return <Icon className={cn("h-5 w-5", className)} strokeWidth={strokeWidth} aria-hidden="true" />;
}

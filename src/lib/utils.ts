import type { Lang } from "./types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function isLang(value: string): value is Lang {
  return value === "hi" || value === "en";
}

export function assertLang(value: string): Lang {
  if (!isLang(value)) {
    throw new Error(`Unsupported language: ${value}`);
  }
  return value;
}

export function formatDate(
  dateISO: string | null | undefined,
  lang: Lang,
): string | null {
  if (!dateISO) return null;
  const date = new Date(dateISO);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function readingTime(
  paragraphs: string[],
  lang: Lang,
): string {
  const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 180));
  return lang === "hi" ? `${minutes} मिनट` : `${minutes} min read`;
}

export function normalizePhoneForTel(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mailto(email: string, subject?: string): string {
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}

export function truncate(text: string, max = 150): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

import type { Lang, Localized } from "./types";

export const zone = "Asia/Kolkata";
export const indiaDay = (date = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", {timeZone: zone}).format(date);

export function validDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return Number.isFinite(+d) && d.toISOString().slice(0,10) === value;
}

export function shiftDay(day: string, n: number) {
  const d = new Date(day + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0,10);
}

export function dayLabel(day: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    timeZone: zone, weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(new Date(day + "T00:00:00+05:30"));
}

export type ScheduleRow = {
  day: string | null; weekday: string; morning: string; evening: string;
  note_hi: string; note_en: string; cancelled: boolean;
};

export function scheduleFor(day: string, rows: ScheduleRow[], fallback?: Localized) {
  const weekday = String(new Date(day + "T00:00:00Z").getUTCDay());
  const row = rows.find(r => r.day === day) ?? rows.find(r => !r.day && r.weekday === weekday);
  if (!row) return { hours: fallback, note: undefined, cancelled: false, special: false };
  const times = [row.morning, row.evening].filter(Boolean).join(" · ");
  const hours = row.cancelled ? {hi: "आरती नहीं होगी", en: "No aarti"} :
    {hi: times, en: times};
  const note = {hi: row.note_hi || row.note_en, en: row.note_en || row.note_hi};
  return { hours, note, cancelled: row.cancelled, special: Boolean(row.day) };
}

export type Darshan = {
  day: string; session: "morning" | "evening"; src: string; caption_hi: string; caption_en: string;
};
export function photoTitle(photo: Darshan, lang: Lang) {
  const morning = photo.session === "morning";
  return lang === "hi" ? (morning ? "प्रातः दर्शन" : "संध्या दर्शन") : (morning ? "Morning darshan" : "Evening darshan");
}

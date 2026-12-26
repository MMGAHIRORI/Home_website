import type { AshramEvent } from "./types";

export function validatedPin(value: unknown) {
  if (typeof value !== "string" || !/^-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?$/.test(value.trim())) return undefined;
  const [lat, lng] = value.split(",").map(Number);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180 || (!lat && !lng)) return undefined;
  return lat + "," + lng;
}

const hosts = { youtube: "youtube.com", facebook: "facebook.com", instagram: "instagram.com" };

export function profileLink(network: keyof typeof hosts, value: unknown) {
  try {
    const url = new URL(String(value));
    const domain = hosts[network];
    if (url.protocol !== "https:" || url.username || url.password ||
      !(url.hostname === domain || url.hostname.endsWith("." + domain)) ||
      !url.pathname.replaceAll("/", "")) return "";
    return url.href;
  } catch {
    return "";
  }
}

export function scheduleEvents(rows: AshramEvent[], now = new Date()) {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(now);
  return rows.map((row): AshramEvent =>
    row.dateISO && row.dateISO.slice(0, 10) < today ? { ...row, status: "past" } : row
  ).sort((a, b) => {
    if (a.status !== b.status) return a.status === "past" ? 1 : -1;
    if (!a.dateISO || !b.dateISO) return Number(!a.dateISO) - Number(!b.dateISO);
    return a.dateISO.localeCompare(b.dateISO) * (a.status === "past" ? -1 : 1);
  });
}

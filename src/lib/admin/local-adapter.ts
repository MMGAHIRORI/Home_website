import type { AdminCollection } from "./config";
import type { AdminAdapter, AdminRow } from "./types";
import type { AdminSeed } from "./seed";

const STORAGE_KEY = "mmg-admin-local-drafts-v1";

function readStore(seed: AdminSeed): AdminSeed {
  if (typeof window === "undefined") return seed;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<AdminSeed>;
    return {
      events: Array.isArray(parsed.events) ? (parsed.events as AdminRow[]) : seed.events,
      news: Array.isArray(parsed.news) ? (parsed.news as AdminRow[]) : seed.news,
      gallery: Array.isArray(parsed.gallery) ? (parsed.gallery as AdminRow[]) : seed.gallery,
      settings: Array.isArray(parsed.settings) ? (parsed.settings as AdminRow[]) : seed.settings,
      homepage: Array.isArray(parsed.homepage) ? (parsed.homepage as AdminRow[]) : seed.homepage,
      live_streams: Array.isArray(parsed.live_streams) ? (parsed.live_streams as AdminRow[]) : seed.live_streams,
      mahant_profiles: Array.isArray(parsed.mahant_profiles) ? (parsed.mahant_profiles as AdminRow[]) : seed.mahant_profiles,
      temples: Array.isArray(parsed.temples) ? (parsed.temples as AdminRow[]) : seed.temples,
      donations: Array.isArray(parsed.donations) ? (parsed.donations as AdminRow[]) : seed.donations,
      about: Array.isArray(parsed.about) ? (parsed.about as AdminRow[]) : seed.about,
      contact_messages: Array.isArray(parsed.contact_messages) ? (parsed.contact_messages as AdminRow[]) : seed.contact_messages,
      donation_inquiries: Array.isArray(parsed.donation_inquiries) ? (parsed.donation_inquiries as AdminRow[]) : seed.donation_inquiries,
    };
  } catch {
    return seed;
  }
}

function writeStore(store: AdminSeed) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function seedKeyToCollection(key: string): keyof AdminSeed | null {
  if (
    key === "events" ||
    key === "news" ||
    key === "gallery" ||
    key === "settings" ||
    key === "homepage" ||
    key === "live_streams" ||
    key === "mahant_profiles" ||
    key === "temples" ||
    key === "donations" ||
    key === "about" ||
    key === "contact_messages" ||
    key === "donation_inquiries"
  ) {
    return key;
  }
  return null;
}

export function createLocalAdapter(seed: AdminSeed): AdminAdapter {
  let store = readStore(seed);

  return {
    mode: "local",
    async list(collection: AdminCollection) {
      const key = seedKeyToCollection(collection.key);
      if (!key) return [];
      return [...store[key]];
    },
    async save(collection: AdminCollection, row: AdminRow) {
      const key = seedKeyToCollection(collection.key);
      if (!key) throw new Error("Unknown local collection.");
      const rows = [...store[key]];
      const id =
        (typeof row.id === "string" && row.id.length > 0) ||
        typeof row.id === "number"
          ? row.id
          : `local-${collection.key}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const nextRow = { ...row, id };
      const index = rows.findIndex((candidate) => candidate.id === id);
      if (index >= 0) {
        rows[index] = nextRow;
      } else if (collection.singleton) {
        rows.splice(0, rows.length, nextRow);
      } else {
        rows.unshift(nextRow);
      }
      store = { ...store, [key]: rows };
      writeStore(store);
      return nextRow;
    },
    async remove(collection: AdminCollection, row: AdminRow) {
      const key = seedKeyToCollection(collection.key);
      if (!key) throw new Error("Unknown local collection.");
      const rows = store[key].filter((candidate) => candidate.id !== row.id);
      store = { ...store, [key]: rows };
      writeStore(store);
    },
  };
}

export function exportLocalDrafts(): string {
  if (typeof window === "undefined") return "{}";
  return window.localStorage.getItem(STORAGE_KEY) ?? "{}";
}

export function clearLocalDrafts() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

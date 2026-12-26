import type { Localized } from "@/lib/types";

export type LivePlatform = "youtube" | "facebook" | "external";
export type LiveStatus = "scheduled" | "live" | "ended";

export interface LiveKathaEntry {
  id: string;
  title: Localized;
  speaker: Localized;
  description: Localized<string[]>;
  platform: LivePlatform;
  streamUrl: string;
  streamId: string;
  thumbnailUrl?: string;
  status: LiveStatus;
  scheduledAt: string | null;
  recordingUrl: string;
}

export interface LiveKathaData {
  entries: LiveKathaEntry[];
  live: LiveKathaEntry | null;
  upcoming: LiveKathaEntry[];
  previous: LiveKathaEntry[];
  featured: LiveKathaEntry | null;
}

export const LIVE_PLATFORMS: LivePlatform[] = [
  "youtube",
  "facebook",
  "external",
];

export const LIVE_STATUSES: LiveStatus[] = ["scheduled", "live", "ended"];

const YOU_TUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const FACEBOOK_HOSTS = new Set([
  "facebook.com",
  "www.facebook.com",
  "m.facebook.com",
  "web.facebook.com",
  "fb.watch",
  "www.fb.watch",
]);

const DIRECT_VIDEO_PATTERN = /\.(mp4|webm|ogg|m3u8)(?:[?#]|$)/i;

const SECRET_QUERY_KEYS = new Set([
  "key",
  "secret",
  "token",
  "signature",
  "password",
  "passphrase",
  "auth",
  "stream_key",
  "streamkey",
]);

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function hostOf(url: URL): string {
  return url.hostname.toLowerCase().replace(/\.$/, "");
}

export function isSafeHttpsUrl(value: unknown): boolean {
  const raw = clean(value);
  if (!raw) return false;
  try {
    const url = new URL(raw);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

function containsSecretQuery(url: URL): boolean {
  for (const key of url.searchParams.keys()) {
    if (SECRET_QUERY_KEYS.has(key.toLowerCase())) return true;
  }
  return false;
}

function containsSecretFragment(url: URL): boolean {
  const fragment = url.hash.replace(/^#/, "");
  if (!fragment) return false;
  for (const key of new URLSearchParams(fragment).keys()) {
    if (SECRET_QUERY_KEYS.has(key.toLowerCase())) return true;
  }
  return false;
}

function containsSecret(url: URL): boolean {
  return containsSecretQuery(url) || containsSecretFragment(url);
}

/**
 * Public URLs must be HTTPS and must not carry credentials in the query
 * string. This is used when reading rows as well, so an older or hand-edited
 * record can never leak a private stream key onto a public page.
 */
export function isPublicStreamUrl(value: unknown): boolean {
  const raw = clean(value);
  if (!isSafeHttpsUrl(raw)) return false;
  try {
    return !containsSecret(new URL(raw));
  } catch {
    return false;
  }
}

/**
 * Public YouTube thumbnail for a video/watch/live URL or a raw 11-character
 * video ID. `hqdefault.jpg` is available for every public video, so the
 * player can show a poster without calling the YouTube API.
 */
export function youTubeThumbnailUrl(value: unknown): string | undefined {
  const id = parseYouTubeId(value);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : undefined;
}

export function parseYouTubeId(value: unknown): string | null {
  const raw = clean(value);
  if (!raw) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  if (!YOU_TUBE_HOSTS.has(hostOf(url))) return null;
  if (containsSecret(url)) return null;

  if (hostOf(url).endsWith("youtu.be")) {
    const candidate = url.pathname.split("/").filter(Boolean)[0] ?? "";
    return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
  }

  const searchId = url.searchParams.get("v");
  if (searchId && /^[A-Za-z0-9_-]{11}$/.test(searchId)) return searchId;

  const segments = url.pathname.split("/").filter(Boolean);
  const marker = segments.findIndex((segment) =>
    ["embed", "live", "shorts", "v"].includes(segment),
  );
  const candidate = marker >= 0 ? segments[marker + 1] ?? "" : "";
  return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
}

export interface NormalisedLiveStream {
  platform: LivePlatform;
  streamUrl: string;
  streamId: string;
}

/**
 * Validates and normalises an administrator-supplied streaming URL.
 *
 * Only public HTTPS watch/embed URLs are accepted. Private stream keys or
 * tokens are deliberately rejected so they can never reach the public page.
 */
export function normaliseLiveStream(
  platformRaw: unknown,
  urlRaw: unknown,
  idRaw: unknown,
): NormalisedLiveStream | { error: string } {
  const platform = LIVE_PLATFORMS.includes(platformRaw as LivePlatform)
    ? (platformRaw as LivePlatform)
    : "youtube";
  const urlText = clean(urlRaw);
  const idText = clean(idRaw);

  if (platform === "youtube") {
    const streamId = parseYouTubeId(idText) ?? parseYouTubeId(urlText);
    if (!streamId) {
      if (!urlText && !idText) {
        return { platform, streamUrl: "", streamId: "" };
      }
      return {
        error:
          "Enter a valid public YouTube live or watch URL (or an 11-character video ID).",
      };
    }
    return {
      platform,
      streamUrl: `https://www.youtube.com/watch?v=${streamId}`,
      streamId,
    };
  }

  if (!urlText) {
    return { platform, streamUrl: "", streamId: idText };
  }

  if (!isSafeHttpsUrl(urlText)) {
    return { error: "The stream URL must be a public HTTPS address." };
  }

  let url: URL;
  try {
    url = new URL(urlText);
  } catch {
    return { error: "The stream URL is not valid." };
  }

  if (containsSecret(url)) {
    return {
      error:
        "This URL contains a private key or token. Use only the public watch or embed URL, never a stream key.",
    };
  }

  if (platform === "facebook" && !FACEBOOK_HOSTS.has(hostOf(url))) {
    return {
      error: "Enter a public Facebook video or live URL (facebook.com or fb.watch).",
    };
  }

  return { platform, streamUrl: url.toString(), streamId: idText };
}

export function isDirectVideoUrl(value: unknown): boolean {
  const raw = clean(value);
  if (!raw) return false;
  return DIRECT_VIDEO_PATTERN.test(raw);
}

/**
 * Returns the embeddable player URL. `null` means the URL should be rendered
 * with a native <video> element (direct MP4/WebM/HLS URL) instead of an iframe.
 */
export function getLiveEmbedUrl(stream: {
  platform: LivePlatform;
  streamUrl: string;
  streamId: string;
}): string | null {
  if (stream.platform === "youtube") {
    const id =
      parseYouTubeId(stream.streamId) ?? parseYouTubeId(stream.streamUrl);
    if (!id) return null;
    const params = new URLSearchParams({
      rel: "0",
      modestbranding: "1",
      playsinline: "1",
    });
    return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
  }

  if (!isPublicStreamUrl(stream.streamUrl)) return null;

  if (stream.platform === "facebook") {
    const params = new URLSearchParams({
      href: stream.streamUrl,
      show_text: "false",
      autoplay: "false",
      width: "1280",
    });
    return `https://www.facebook.com/plugins/video.php?${params.toString()}`;
  }

  if (isDirectVideoUrl(stream.streamUrl)) return null;
  return stream.streamUrl;
}

export function platformLabel(
  platform: LivePlatform,
  lang: "hi" | "en",
): string {
  if (platform === "youtube") return "YouTube";
  if (platform === "facebook") return "Facebook";
  return lang === "hi" ? "बाहरी स्ट्रीम" : "External stream";
}

export function formatLiveSchedule(
  value: string | null,
  lang: "hi" | "en",
): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function isFutureDate(value: string | null): boolean {
  if (!value) return false;
  const time = new Date(value).getTime();
  return Number.isFinite(time) && time > Date.now();
}

export function countdown(target: string, now: number) {
  const total = Math.ceil((Date.parse(target)-now)/1000);
  if (!Number.isFinite(total) || total <= 0) return null;
  const digits = [Math.floor(total/3600)%24, Math.floor(total/60)%60, total%60];
  return {days:Math.floor(total/86400), clock:digits.map(n=>String(n).padStart(2,"0")).join(":")};
}

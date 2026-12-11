"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  EyeOff,
  Radio,
} from "lucide-react";

import { LivePlayer } from "@/components/LivePlayer";
import type { Lang } from "@/lib/types";
import {
  getLiveEmbedUrl,
  isDirectVideoUrl,
  isSafeHttpsUrl,
  normaliseLiveStream,
  platformLabel,
  youTubeThumbnailUrl,
  type LivePlatform,
} from "@/lib/live-stream";

export interface LiveStreamPreviewValues {
  platform: string;
  stream_url: string;
  stream_id: string;
  title_hi: string;
  title_en: string;
  thumbnail_url: string;
  status: string;
  published: boolean;
}

/**
 * Admin-side preview of the public Live Katha player. It uses the same
 * validation and embed helpers as the homepage, so an administrator can
 * test a stream URL before marking a session live.
 */
export function LiveStreamPreview({
  lang,
  values,
}: {
  lang: Lang;
  values: LiveStreamPreviewValues;
}) {
  const normalised = normaliseLiveStream(
    values.platform,
    values.stream_url,
    values.stream_id,
  );
  const error = "error" in normalised ? normalised.error : "";
  const source = "error" in normalised ? null : normalised;
  const platform: LivePlatform = source?.platform ?? "youtube";
  const title =
    (lang === "hi" ? values.title_hi : values.title_en).trim() ||
    values.title_hi.trim() ||
    values.title_en.trim() ||
    (lang === "hi" ? "लाइव कथा" : "Live Katha");
  const customThumbnail = values.thumbnail_url.trim();
  const poster =
    (customThumbnail &&
    (customThumbnail.startsWith("/") || isSafeHttpsUrl(customThumbnail))
      ? customThumbnail
      : undefined) ??
    (source
      ? youTubeThumbnailUrl(source.streamId) ??
        youTubeThumbnailUrl(source.streamUrl)
      : undefined);
  const embedUrl = source ? getLiveEmbedUrl(source) : null;
  const directUrl =
    source && isDirectVideoUrl(source.streamUrl)
      ? source.streamUrl
      : undefined;
  const hasSource = Boolean(source?.streamUrl);
  const isLive = values.status === "live";
  const isPublished = values.published;

  const statusLabel = error
    ? lang === "hi"
      ? "कॉन्फ़िगरेशन त्रुटि"
      : "Configuration error"
    : !isPublished
      ? lang === "hi"
        ? "ड्राफ्ट — सार्वजनिक नहीं"
        : "Draft — not public"
      : isLive
        ? lang === "hi"
          ? "अभी लाइव"
          : "Live now"
        : values.status === "ended"
          ? lang === "hi"
            ? "समाप्त"
            : "Ended"
          : lang === "hi"
            ? "निर्धारित"
            : "Scheduled";

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-cream">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <p className="flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.18em] text-gold-dark">
          <Radio className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          {lang === "hi" ? "प्लेयर पूर्वावलोकन" : "Player preview"}
        </p>
        <span
          className={
            isLive && isPublished && !error
              ? "inline-flex items-center gap-1.5 rounded-full bg-[#3f7b56]/10 px-2.5 py-1 text-[9px] font-medium text-[#2f5c40]"
              : "inline-flex items-center gap-1.5 rounded-full bg-cream-deep px-2.5 py-1 text-[9px] font-medium text-muted"
          }
        >
          {isLive && isPublished && !error ? (
            <span className="h-1.5 w-1.5 rounded-full bg-[#3f7b56]" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
          )}
          {statusLabel}
        </span>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[1.5fr_1fr] sm:items-start">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-gold/25 bg-maroon-deep">
          {!error && hasSource ? (
            <LivePlayer
              lang={lang}
              title={title}
              embedUrl={embedUrl}
              directUrl={directUrl}
              poster={poster}
              isLive={isLive}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 px-5 text-center text-cream">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-heading text-xl text-gold-light">
                ॐ
              </span>
              <p className="max-w-sm text-[11px] leading-5 text-cream/75">
                {error
                  ? error
                  : lang === "hi"
                    ? "प्लेयर देखने के लिए सार्वजनिक स्ट्रीम URL या YouTube वीडियो ID डालें।"
                    : "Add a public stream URL or a YouTube video ID to preview the player."}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3 text-[10px] leading-5 text-muted">
          <div className="flex items-start gap-2">
            <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-dark" strokeWidth={1.7} aria-hidden="true" />
            <p>
              {isLive && isPublished
                ? lang === "hi"
                  ? "यही प्लेयर सार्वजनिक होमपेज पर दिखाई देगा। सहेजने के बाद परिवर्तन लागू होंगे।"
                  : "This is the public homepage player. Changes appear after saving and revalidation."
                : isLive
                  ? lang === "hi"
                    ? "यह सत्र लाइव है, लेकिन Published बंद होने से सार्वजनिक प्लेयर छिपा रहेगा।"
                    : "This session is live, but the public player stays hidden because Published is OFF."
                  : lang === "hi"
                    ? "होमपेज प्लेयर केवल तब चलता है जब Status “Live now” और Published ON हो।"
                    : "The homepage player loads only when Status is “Live now” and Published is ON."}
            </p>
          </div>

          {source && (
            <div className="rounded-xl border border-line bg-cream-light p-3">
              <p className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.12em] text-gold-dark">
                {platformLabel(platform, lang)}
                {source.streamId && (
                  <span className="truncate normal-case tracking-normal text-muted/70">
                    · {source.streamId}
                  </span>
                )}
              </p>
              {source.streamUrl && (
                <a
                  href={source.streamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 font-medium text-maroon underline decoration-gold/40 underline-offset-4 hover:text-saffron-deep"
                >
                  {lang === "hi" ? "स्ट्रीम नए टैब में खोलें" : "Open stream in a new tab"}
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}
              {poster?.startsWith("https://i.ytimg.com/") && (
                <p className="mt-1.5 text-[9px] text-muted/60">
                  {lang === "hi"
                    ? "YouTube थंबनेल अपने आप उपयोग हो रहा है।"
                    : "YouTube thumbnail is being used automatically."}
                </p>
              )}
            </div>
          )}

          {error && (
            <p className="flex items-start gap-2 rounded-xl border border-maroon/20 bg-maroon/[0.04] p-3 text-maroon">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

import Image from "next/image";
import {
  ArrowUpRight,
  CalendarClock,
  ExternalLink,
  Facebook,
  Play,
  Radio,
  Youtube,
} from "lucide-react";

import { ButtonLink } from "@/components/ButtonLink";
import { LivePlayer } from "@/components/LivePlayer";
import type { Lang, Localized } from "@/lib/types";
import {
  formatLiveSchedule,
  getLiveEmbedUrl,
  isDirectVideoUrl,
  isSafeHttpsUrl,
  platformLabel,
  youTubeThumbnailUrl,
  type LiveKathaData,
  type LiveKathaEntry,
  type LivePlatform,
} from "@/lib/live-stream";
import { localizedPath } from "@/lib/site";

interface LiveSectionCopy {
  eyebrow: Localized;
  title: Localized;
  description: Localized;
  image?: string;
  imageAlt?: Localized;
  ctaLabel: Localized;
  ctaHref: string;
}

function PlatformIcon({
  platform,
  className,
}: {
  platform: LivePlatform;
  className?: string;
}) {
  if (platform === "youtube") {
    return <Youtube className={className} strokeWidth={1.7} aria-hidden="true" />;
  }
  if (platform === "facebook") {
    return <Facebook className={className} strokeWidth={1.7} aria-hidden="true" />;
  }
  return <ExternalLink className={className} strokeWidth={1.7} aria-hidden="true" />;
}

function ScheduleRow({
  lang,
  entry,
}: {
  lang: Lang;
  entry: LiveKathaEntry;
}) {
  const schedule = formatLiveSchedule(entry.scheduledAt, lang);
  return (
    <li className="rounded-xl border border-line/80 bg-cream p-3.5">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
          <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-saffron-deep">
            {schedule ??
              (lang === "hi" ? "समय की घोषणा शीघ्र" : "Time to be announced")}
          </p>
          <p className="mt-1 text-[12px] font-medium leading-5 text-maroon">
            {entry.title[lang]}
          </p>
          {entry.speaker[lang] && (
            <p className="mt-0.5 text-[10px] text-muted">{entry.speaker[lang]}</p>
          )}
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.12em] text-muted/70">
            <PlatformIcon platform={entry.platform} className="h-3 w-3" />
            {platformLabel(entry.platform, lang)}
          </p>
        </div>
      </div>
    </li>
  );
}

export function LiveKathaSection({
  lang,
  section,
  data,
  youtubeUrl,
}: {
  lang: Lang;
  section: LiveSectionCopy;
  data: LiveKathaData;
  youtubeUrl?: string;
}) {
  const isLive = Boolean(data.live);
  const nextUp = data.upcoming[0] ?? null;
  const safeSectionHref =
    section.ctaHref.startsWith("/") || isSafeHttpsUrl(section.ctaHref)
      ? section.ctaHref
      : localizedPath(lang, "/contact");
  const watchHref =
    data.live?.streamUrl || nextUp?.streamUrl || safeSectionHref;
  const externalWatch = isSafeHttpsUrl(watchHref);
  const embedUrl = data.live ? getLiveEmbedUrl(data.live) : null;
  const directUrl =
    data.live && isDirectVideoUrl(data.live.streamUrl)
      ? data.live.streamUrl
      : undefined;
  const poster =
    (data.live
      ? data.live.thumbnailUrl ??
        youTubeThumbnailUrl(data.live.streamId) ??
        youTubeThumbnailUrl(data.live.streamUrl)
      : nextUp
        ? nextUp.thumbnailUrl ??
          youTubeThumbnailUrl(nextUp.streamId) ??
          youTubeThumbnailUrl(nextUp.streamUrl)
        : undefined) ?? section.image;
  const titleId = "live-katha-title";

  return (
    <section
      id="live-katha"
      aria-labelledby={titleId}
      className="relative overflow-hidden border-b border-line/80 bg-cream py-16 sm:py-24"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.4] [background:radial-gradient(circle_at_12%_8%,rgba(214,166,79,0.18),transparent_38%),radial-gradient(circle_at_90%_92%,rgba(112,43,43,0.10),transparent_40%)]"
        aria-hidden="true"
      />
      <div className="container-shell relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-saffron-deep">
              {isLive ? (
                <>
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b23b3b] opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#b23b3b]" />
                  </span>
                  {lang === "hi" ? "अभी लाइव" : "Live now"}
                </>
              ) : (
                <>
                  <Radio className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                  {section.eyebrow[lang]}
                </>
              )}
            </span>
            <h2
              id={titleId}
              className="mt-4 text-balance font-heading text-2xl font-semibold leading-tight text-maroon sm:text-3xl lg:text-[2.1rem]"
            >
              {data.live?.title[lang] ?? section.title[lang]}
            </h2>
            <p className="mt-3 max-w-xl text-[13px] leading-7 text-muted">
              {data.live?.description[lang].join(" ") ||
                section.description[lang]}
            </p>
            {data.live?.speaker[lang] && (
              <p className="mt-2 text-[11px] font-medium text-saffron-deep">
                {lang === "hi" ? "प्रवक्ता" : "Speaker"}: {data.live.speaker[lang]}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {watchHref && (
              <ButtonLink
                href={watchHref}
                external={externalWatch}
                variant={isLive ? "gold" : "secondary"}
                size="md"
              >
                {isLive
                  ? lang === "hi"
                    ? "लाइव देखें"
                    : "Watch live"
                  : section.ctaLabel[lang]}
              </ButtonLink>
            )}
            {youtubeUrl && (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-[11px] font-medium text-muted transition-colors hover:border-gold hover:text-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2"
              >
                <Youtube className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "आधिकारिक चैनल" : "Official channel"}
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.55fr_0.85fr] lg:items-start">
          <div className="overflow-hidden rounded-3xl border border-gold/30 bg-maroon-deep p-2 shadow-soft">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-maroon-deep">
              {data.live ? (
                <LivePlayer
                  lang={lang}
                  title={data.live.title[lang]}
                  embedUrl={embedUrl}
                  directUrl={directUrl}
                  poster={poster}
                  isLive
                />
              ) : (
                <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
                  {poster ? (
                    <Image
                      src={poster}
                      alt={section.imageAlt?.[lang] ?? section.title[lang]}
                      fill
                      sizes="(max-width: 1024px) 92vw, 60rem"
                      className="object-cover opacity-45"
                    />
                  ) : (
                    <div
                      className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(214,166,79,0.3),transparent_45%),radial-gradient(circle_at_80%_90%,rgba(232,117,22,0.2),transparent_40%)]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep via-maroon-deep/55 to-maroon-deep/35" />
                  <div className="relative flex flex-col items-center gap-3">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-heading text-2xl text-gold-light">
                      ॐ
                    </span>
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-light">
                      {lang === "hi" ? "अभी प्रसारण नहीं" : "Currently offline"}
                    </p>
                    <p className="max-w-md font-heading text-[16px] font-medium leading-snug text-cream sm:text-[20px]">
                      {nextUp
                        ? nextUp.title[lang]
                        : lang === "hi"
                          ? "अगले लाइव प्रसारण की घोषणा शीघ्र"
                          : "The next live broadcast will be announced soon"}
                    </p>
                    {nextUp && (
                      <p className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-3 py-1.5 text-[10px] text-cream/80">
                        <CalendarClock className="h-3 w-3" strokeWidth={1.7} aria-hidden="true" />
                        {formatLiveSchedule(nextUp.scheduledAt, lang) ??
                          (lang === "hi" ? "समय की घोषणा शीघ्र" : "Time to be announced")}
                      </p>
                    )}
                    <p className="max-w-sm text-[11px] leading-5 text-cream/60">
                      {lang === "hi"
                        ? "लाइव कथा के समय इस पृष्ठ पर लौटें। आश्रम की पुष्टि के बिना कोई समय प्रकाशित नहीं किया जाता।"
                        : "Return to this page at katha time. No schedule is published without the Ashram's confirmation."}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-3 text-cream sm:px-4">
              <div className="flex items-center gap-2 text-[10px] text-cream/70">
                {data.live ? (
                  <>
                    <PlatformIcon platform={data.live.platform} className="h-3.5 w-3.5 text-gold-light" />
                    {platformLabel(data.live.platform, lang)}
                    {formatLiveSchedule(data.live.scheduledAt, lang) && (
                      <>
                        <span className="text-cream/30" aria-hidden="true">•</span>
                        {formatLiveSchedule(data.live.scheduledAt, lang)}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-gold-light" strokeWidth={1.7} aria-hidden="true" />
                    {lang === "hi"
                      ? "कथा का प्रसारण आश्रम द्वारा नियंत्रित होता है"
                      : "Broadcast is controlled by the Ashram"}
                  </>
                )}
              </div>
              {data.live && (
                <a
                  href={data.live.streamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[10px] font-medium text-gold-light underline decoration-gold/40 underline-offset-4 hover:text-cream"
                >
                  {lang === "hi" ? "मूल स्ट्रीम खोलें" : "Open source stream"}
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-cream-light p-5 shadow-soft">
            <p className="flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.18em] text-gold-dark">
              <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
              {lang === "hi" ? "आगामी कथा" : "Upcoming katha"}
            </p>
            {data.upcoming.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {data.upcoming.map((entry) => (
                  <ScheduleRow key={entry.id} lang={lang} entry={entry} />
                ))}
              </ul>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-gold/40 bg-cream px-4 py-6 text-center">
                <p className="text-[11px] leading-6 text-muted">
                  {lang === "hi"
                    ? "अगली लाइव कथा की पुष्ट तिथि शीघ्र घोषित की जाएगी।"
                    : "The confirmed date of the next live katha will be announced soon."}
                </p>
              </div>
            )}

            <div className="mt-4 border-t border-line pt-4">
              <ButtonLink
                href={localizedPath(lang, "/contact")}
                variant="ghost"
                size="sm"
                showArrow={false}
                className="w-full border border-line"
              >
                {lang === "hi" ? "कथा के बारे में पूछें" : "Ask about the katha"}
              </ButtonLink>
            </div>
          </div>
        </div>

        {data.previous.length > 0 && (
          <div className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-dark">
                  {lang === "hi" ? "पिछली कथाएँ" : "Previous kathas"}
                </p>
                <h3 className="mt-2 font-heading text-xl font-semibold text-maroon sm:text-2xl">
                  {lang === "hi" ? "रिकॉर्डिंग में कथा श्रवण" : "Listen again in the recordings"}
                </h3>
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.previous.slice(0, 3).map((entry) => {
                const href = entry.recordingUrl || entry.streamUrl;
                if (!isSafeHttpsUrl(href)) return null;
                const thumb =
                  entry.thumbnailUrl ??
                  youTubeThumbnailUrl(entry.recordingUrl) ??
                  youTubeThumbnailUrl(entry.streamUrl);
                return (
                  <a
                    key={entry.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group overflow-hidden rounded-2xl border border-line bg-cream-light transition-colors hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2"
                  >
                    <div className="relative aspect-video overflow-hidden bg-cream-deep">
                      {thumb ? (
                        <Image
                          src={thumb}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 30vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-maroon-deep font-heading text-2xl text-gold-light">
                          ॐ
                        </div>
                      )}
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-maroon-deep/85 px-2.5 py-1 text-[9px] text-cream">
                        <Play className="h-2.5 w-2.5" strokeWidth={2} aria-hidden="true" />
                        {lang === "hi" ? "देखें" : "Watch"}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-[12px] font-medium leading-5 text-maroon">
                        {entry.title[lang]}
                      </p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted/70">
                        <PlatformIcon platform={entry.platform} className="h-3 w-3" />
                        {formatLiveSchedule(entry.scheduledAt, lang) ??
                          platformLabel(entry.platform, lang)}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

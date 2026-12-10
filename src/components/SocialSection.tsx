import Image from "next/image";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  MessageCircle,
  Play,
  Youtube,
} from "lucide-react";

import type { Lang, SiteSettings } from "@/lib/types";
import type { YouTubeVideo } from "@/lib/content-fetch";
import { getSocialLinks } from "@/lib/site";

const iconMap = {
  youtube: Youtube,
  facebook: Facebook,
  instagram: Instagram,
  whatsapp: MessageCircle,
} as const;

const descriptions = {
  youtube: {
    hi: "लाइव कथा, रिकॉर्डिंग और सत्संग की झलकियाँ।",
    en: "Live katha, recordings and glimpses of satsang.",
  },
  facebook: {
    hi: "आश्रम की आधिकारिक सूचनाएँ और छायाचित्र।",
    en: "Official Ashram updates and photographs.",
  },
  instagram: {
    hi: "आश्रम जीवन की दैनिक झलकियाँ।",
    en: "Daily glimpses of life at the Ashram.",
  },
  whatsapp: {
    hi: "आश्रम से सीधे संपर्क करें।",
    en: "Reach the Ashram directly.",
  },
} as const;

function formatVideoDate(value: string, lang: Lang): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function SocialSection({
  lang,
  settings,
  videos,
}: {
  lang: Lang;
  settings: SiteSettings;
  videos: YouTubeVideo[];
}) {
  const available = getSocialLinks(settings).filter((social) => social.href);
  const profileLinks = available.filter((social) => social.key !== "whatsapp");
  // A lone WhatsApp card duplicates the footer and is not a social feed. Show
  // the section once at least one official profile exists, or when videos are
  // available.
  const links = profileLinks.length > 0 ? available : [];
  if (links.length === 0 && videos.length === 0) return null;

  return (
    <section
      id="connect"
      aria-labelledby="connect-title"
      className="relative overflow-hidden border-t border-line/80 bg-cream-deep/45 py-16 sm:py-20"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background:repeating-conic-gradient(from_0deg_at_88%_12%,rgba(214,166,79,0.16)_0deg_1deg,transparent_1deg_9deg)] [mask-image:radial-gradient(circle_at_88%_12%,black,transparent_45%)]"
        aria-hidden="true"
      />
      <div className="container-shell relative">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold-dark">
              {lang === "hi" ? "आश्रम से जुड़ें" : "Connect with the Ashram"}
            </p>
            <h2
              id="connect-title"
              className="mt-3 text-balance font-heading text-2xl font-semibold leading-tight text-maroon sm:text-3xl"
            >
              {lang === "hi"
                ? "आधिकारिक माध्यमों से जुड़े रहें"
                : "Stay connected through official channels"}
            </h2>
            <p className="mt-3 text-[13px] leading-7 text-muted">
              {lang === "hi"
                ? "केवल आश्रम द्वारा पुष्ट किए गए सोशल मीडिया लिंक ही यहाँ दिखाए जाते हैं। कोई काल्पनिक गतिविधि प्रदर्शित नहीं की जाती।"
                : "Only social links confirmed by the Ashram are shown here. No activity is invented or displayed."}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-cream px-3.5 py-1.5 text-[10px] text-saffron-deep">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
            {lang === "hi" ? "सत्यापित लिंक" : "Verified links"}
          </span>
        </div>

        {links.length > 0 && (
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {links.map((social) => {
              const Icon = iconMap[social.key];
              return (
                <a
                  key={social.key}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-[7.5rem] flex-col justify-between rounded-2xl border border-line bg-cream-light p-4 transition-colors hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-maroon">
                      <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-gold-dark/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4">
                    <p className="text-[12px] font-semibold text-maroon">{social.label}</p>
                    <p className="mt-1 text-[10px] leading-5 text-muted">
                      {descriptions[social.key][lang]}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        )}

        {videos.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-gold-dark">
                <Youtube className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                {lang === "hi" ? "नवीनतम वीडियो" : "Latest videos"}
              </p>
              {settings.socials.youtube && (
                <a
                  href={settings.socials.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[10px] font-medium text-maroon underline decoration-gold/50 underline-offset-4 hover:text-saffron-deep"
                >
                  {lang === "hi" ? "सभी वीडियो" : "All videos"}
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <a
                  key={video.id}
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-2xl border border-line bg-cream-light transition-colors hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2"
                >
                  <div className="relative aspect-video overflow-hidden bg-cream-deep">
                    {video.thumbnail ? (
                      <Image
                        src={video.thumbnail}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 30vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-maroon-deep text-gold-light">
                        <Play className="h-8 w-8" strokeWidth={1.4} aria-hidden="true" />
                      </div>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-maroon-deep/20 opacity-0 transition-opacity group-hover:opacity-100">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/95 text-maroon shadow-soft">
                        <Play className="ml-0.5 h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </span>
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="line-clamp-2 text-[12px] font-medium leading-5 text-maroon">
                      {video.title}
                    </p>
                    {formatVideoDate(video.publishedAt, lang) && (
                      <p className="mt-1.5 text-[10px] text-muted/70">
                        {formatVideoDate(video.publishedAt, lang)}
                      </p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

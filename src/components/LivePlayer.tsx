"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";

export function LivePlayer({
  lang,
  title,
  embedUrl,
  directUrl,
  poster,
  isLive,
}: {
  lang: "hi" | "en";
  title: string;
  embedUrl: string | null;
  directUrl?: string;
  poster?: string;
  isLive: boolean;
}) {
  const [started, setStarted] = useState(false);

  if (directUrl) {
    return (
      <video
        controls
        preload="metadata"
        playsInline
        poster={poster}
        className="h-full w-full bg-maroon-deep object-contain"
        aria-label={title}
      >
        <source src={directUrl} />
        {lang === "hi"
          ? "आपका ब्राउज़र वीडियो प्लेबैक का समर्थन नहीं करता।"
          : "Your browser does not support video playback."}
      </video>
    );
  }

  if (!embedUrl) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-maroon-deep px-6 text-center text-cream">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-heading text-2xl text-gold-light">
          ॐ
        </span>
        <p className="text-[12px] text-cream/75">
          {lang === "hi"
            ? "इस सत्र का सार्वजनिक प्लेयर उपलब्ध नहीं है।"
            : "A public player is not available for this session."}
        </p>
      </div>
    );
  }

  if (started) {
    return (
      <iframe
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-full w-full bg-maroon-deep"
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-maroon-deep">
      {poster ? (
        <Image
          src={poster}
          alt=""
          fill
          sizes="(max-width: 1024px) 92vw, 60rem"
          className="object-cover opacity-80"
        />
      ) : (
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(214,166,79,0.28),transparent_45%),radial-gradient(circle_at_80%_90%,rgba(232,117,22,0.18),transparent_40%)]"
          aria-hidden="true"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/90 via-maroon-deep/30 to-maroon-deep/45" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-5 text-center">
        <button
          type="button"
          onClick={() => setStarted(true)}
          className="group flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-cream/95 text-maroon shadow-gold transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/50 sm:h-20 sm:w-20"
          aria-label={
            isLive
              ? lang === "hi"
                ? "लाइव कथा चलाएँ"
                : "Play the live katha"
              : lang === "hi"
                ? "कथा चलाएँ"
                : "Play the katha"
          }
        >
          <Play className="ml-1 h-6 w-6 sm:h-7 sm:w-7" strokeWidth={1.8} aria-hidden="true" />
        </button>
        <p className="max-w-md font-heading text-[15px] font-medium leading-snug text-cream sm:text-[18px]">
          {title}
        </p>
        <p className="text-[10px] uppercase tracking-[0.2em] text-gold-light">
          {isLive
            ? lang === "hi"
              ? "लाइव प्रसारण"
              : "Live broadcast"
            : lang === "hi"
              ? "रिकॉर्डिंग देखें"
              : "Watch recording"}
        </p>
      </div>
    </div>
  );
}

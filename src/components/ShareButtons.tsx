"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Facebook,
  MessageCircle,
  Share2,
  Twitter,
} from "lucide-react";

export function ShareButtons({
  lang,
  url,
  title,
}: {
  lang: "hi" | "en";
  url: string;
  title: string;
}) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const base =
    "inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-gold hover:text-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted/70">
        <Share2 className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
        {lang === "hi" ? "साझा करें" : "Share"}
      </span>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label={lang === "hi" ? "व्हाट्सऐप पर साझा करें" : "Share on WhatsApp"}
      >
        <MessageCircle className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label={lang === "hi" ? "फेसबुक पर साझा करें" : "Share on Facebook"}
      >
        <Facebook className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label={lang === "hi" ? "एक्स पर साझा करें" : "Share on X"}
      >
        <Twitter className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
      </a>
      <button type="button" onClick={copy} className={base} aria-label={lang === "hi" ? "लिंक कॉपी करें" : "Copy link"}>
        {copied ? (
          <Check className="h-4 w-4 text-[#2f5c40]" strokeWidth={2} aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
        )}
      </button>
      {copied && (
        <span className="text-[10px] text-[#2f5c40]" role="status">
          {lang === "hi" ? "लिंक कॉपी हो गया" : "Link copied"}
        </span>
      )}
    </div>
  );
}

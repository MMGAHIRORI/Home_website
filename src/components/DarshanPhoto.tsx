"use client";

import { useState } from "react";
import Image from "next/image";
import { Download, MessageCircle } from "lucide-react";
import { dayLabel, photoTitle, type Darshan } from "@/lib/daily";
import type { Lang } from "@/lib/types";
import { localizedPath, siteUrl } from "@/lib/site";

export function DarshanPhoto({ photo, lang }: { photo: Darshan; lang: Lang }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const hi = lang === "hi";
  const title = photoTitle(photo, lang);
  const caption = (hi ? photo.caption_hi : photo.caption_en) || photo.caption_hi || photo.caption_en;
  const date = dayLabel(photo.day,lang);
  const url = siteUrl + localizedPath(lang, "/daily-darshan") + "?day=" + photo.day + "#" + photo.session;
  async function savePhoto() {
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch(photo.src, { credentials: "omit" });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const ext = /^(?:image\/)(jpeg|png|webp|avif)$/i.exec(blob.type)?.[1];
      if (!ext) throw new Error();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "darshan-" + photo.day + "-" + photo.session + "." + ext;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <figure id={photo.session} className="darshan-photo">
      <a href={photo.src} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/5] bg-maroon-deep">
        <Image fill className="object-contain" src={photo.src} alt={caption || title} sizes="(max-width: 720px) 94vw, 510px" />
      </a>
      <figcaption>
        <h3>{title}</h3>
        <time dateTime={photo.day}>{date}</time>
        {caption && <p>{caption}</p>}
        <div className="photo-actions">
          <button type="button" onClick={savePhoto} disabled={busy}>
            <Download size={17} aria-hidden />{busy ? "…" : hi ? "डाउनलोड" : "Download"}
          </button>
          <a href={"https://wa.me/?text=" + encodeURIComponent(title + " · " + date + " " + url)}
            target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden />WhatsApp</a>
        </div>
        {failed && <a className="underline" role="status" href={photo.src} target="_blank" rel="noopener noreferrer">
          {hi ? "मूल चित्र खोलकर सेव करें" : "Open the original image to save it"}
        </a>}
      </figcaption>
    </figure>
  );
}

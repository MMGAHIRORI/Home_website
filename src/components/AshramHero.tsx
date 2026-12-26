import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, HeartHandshake, MapPin, Radio } from "lucide-react";
import type { getHomePage } from "@/lib/content-fetch";
import type { AshramEvent, Lang } from "@/lib/types";
import { ashram, localizedPath } from "@/lib/site";
import { formatDate } from "@/lib/utils";

function ShrineHalo() {
  return (
    <svg viewBox="-300 -300 600 600" className="shrine-halo" fill="none" stroke="currentColor" aria-hidden="true">
      <defs>
        <g id="shrine-petal">
          <path d="M0-165 Q-46-212 0-276 Q46-212 0-165Z M0-190 Q-27-224 0-258 Q27-224 0-190Z" />
          <path d="M0-204V-245m-7 19 7 8 7-8" />
          <circle cy="-284" r="2" fill="currentColor" />
        </g>
      </defs>
      {Array.from({length: 32}, (_, i) => (
        <use key={i} href="#shrine-petal" transform={`rotate(${i * 11.25})`} />
      ))}
      {[197,203,264,291,296].map(r => <circle key={r} r={r} />)}
    </svg>
  );
}

export function AshramHero({ lang, home, live, event }: {
  lang: Lang;
  home: Awaited<ReturnType<typeof getHomePage>>;
  live: boolean;
  event?: AshramEvent;
}) {
  const hi = lang === "hi";
  const path = (value: string) => /^https?:\/\//i.test(value) ? value : localizedPath(lang, value);
  const defaultPhoto = home.heroImage === "/images/baba-bhuthnath.webp";
  return (
    <>
      {(live || event) && (
        <Link className="programme-note" href={live ? "#live-katha" : localizedPath(lang, "/events/" + event?.slug)}>
          {live ? <Radio size={18} aria-hidden /> : <CalendarDays size={18} aria-hidden />}
          <span>{live ? (hi ? "लाइव कथा देखें" : "Watch live Katha") :
            event && `${formatDate(event.dateISO, lang)}  ·  ${event.title[lang]}`}</span>
          <ArrowRight size={16} aria-hidden />
        </Link>
      )}
      <section className="ashram-hero" aria-labelledby="ashram-name">
        <div className="container-shell welcome-grid">
          <div className="welcome-copy">
            <p className="invocation">{home.sanskrit[lang]}</p>
            <h1 id="ashram-name">{ashram.name[lang]}</h1>
            <p className="welcome-location"><MapPin size={16} aria-hidden />{home.eyebrow[lang]}</p>
            <p className="welcome-title">{home.title[lang]}</p>
          </div>
          <figure className="shrine">
            <ShrineHalo />
            <div className="shrine-frame">
              <Image src={home.heroImage} alt={defaultPhoto ? home.portraitAlt[lang] : ashram.name[lang]}
                fill preload sizes="(max-width: 759px) 52vw, (max-width: 1200px) 32vw, 390px"
                className="object-cover object-center" />
            </div>
            <figcaption>{defaultPhoto ? home.portraitCaption[lang] : ashram.name[lang]}</figcaption>
          </figure>
          <div className="welcome-actions">
            <Link href={path(home.primaryCtaHref)}>{home.primaryCta[lang]} <ArrowRight size={18} aria-hidden /></Link>
            <Link href={localizedPath(lang, "/donate")}><HeartHandshake size={19} aria-hidden />{hi ? "सेवा एवं दान" : "Seva & donation"}</Link>
          </div>
        </div>
      </section>
    </>
  );
}

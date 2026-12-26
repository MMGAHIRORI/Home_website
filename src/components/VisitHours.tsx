import type { Lang, SiteSettings } from "@/lib/types";
import { mapsLink } from "@/lib/site";

export function VisitHours({ lang, settings }: { lang: Lang; settings: SiteSettings }) {
  const hi = lang === "hi";
  const confirm = hi ? "फोन पर समय पूछें" : "Call for hours";
  return (
    <section aria-label={hi ? "दर्शन एवं आरती" : "Visiting hours"} className="visit-strip border-y border-gold/40 bg-cream-light">
      <div className="container-shell flex flex-wrap items-center justify-between gap-5 py-5 text-maroon">
        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          {(["darshan", "aarti"] as const).map(key => (
            <div key={key}>
              <dt className="font-heading text-lg font-semibold">
                {key === "darshan" ? (hi ? "दर्शन · IST" : "Darshan · IST") : (hi ? "आरती · IST" : "Aarti · IST")}
              </dt>
              <dd className="text-sm">
                {settings[key]?.[lang] ? settings[key][lang] : <a className="underline" href={"tel:" + settings.phoneHref}>{confirm}</a>}
                {key === "aarti" && settings.aartiNote?.[lang] && <span className="block max-w-xs">{settings.aartiNote[lang]}</span>}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
          <div className="flex flex-col gap-2">
            <a className="underline underline-offset-4" href={"tel:" + settings.phoneHref}>{settings.phone}</a>
            <a href={settings.whatsappHref} target="_blank" rel="noopener noreferrer" className="text-[#176643] underline underline-offset-4">WhatsApp</a>
          </div>
          <a className="rounded-full bg-maroon px-5 py-3 text-cream" href={mapsLink(settings)} target="_blank" rel="noopener noreferrer">
            {settings.mapPin ? (hi ? "रास्ता देखें" : "Get directions") : (hi ? "मैप पर खोजें" : "Search Google Maps")}
          </a>
        </div>
      </div>
    </section>
  );
}

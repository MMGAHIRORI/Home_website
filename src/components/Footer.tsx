import Link from "next/link";
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from "lucide-react";
import type { Lang, SiteSettings } from "@/lib/types";
import {
  getSocialLinks,
  localizedPath,
  serviceNavigation,
} from "@/lib/site";
import { ui } from "@/lib/ui";
import { Logo } from "./Logo";
import { Ornament } from "./Ornament";
import { cn } from "@/lib/utils";

const iconMap = {
  youtube: Youtube,
  facebook: Facebook,
  instagram: Instagram,
  whatsapp: MessageCircle,
} as const;

export function Footer({
  lang,
  siteSettings,
}: {
  lang: Lang;
  siteSettings: SiteSettings;
}) {
  const year = new Date().getFullYear();
  const socialLinks = getSocialLinks(siteSettings);
  const missingSocial = socialLinks.some((social) => !social.href);

  return (
    <footer className="relative overflow-hidden bg-maroon-deep text-cream">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background:radial-gradient(circle_at_10%_0%,rgba(214,166,79,0.22),transparent_35%),radial-gradient(circle_at_90%_100%,rgba(232,117,22,0.15),transparent_40%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:repeating-linear-gradient(45deg,#D6A64F_0,#D6A64F_1px,transparent_1px,transparent_18px)]"
        aria-hidden="true"
      />
      <div className="h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="container-shell relative pb-8 pt-14 sm:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.8fr_1fr_1fr] lg:gap-10">
          <div>
            <Logo lang={lang} light />
            <p className="mt-6 max-w-sm text-[13px] leading-7 text-cream/65">
              {ui.footer.intro[lang]}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {socialLinks.map((social) => {
                const Icon = iconMap[social.key];
                if (!social.href) {
                  return (
                    <span
                      key={social.key}
                      className="inline-flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-full border border-cream/15 text-cream/30"
                      title={`${social.label} — ${ui.common.officialLinksSoon[lang]}`}
                      aria-label={`${social.label} — ${ui.common.officialLinksSoon[lang]}`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                  );
                }
                return (
                  <a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 text-gold-light transition-colors hover:border-gold hover:bg-gold hover:text-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    aria-label={social.label}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
            {missingSocial && (
              <p className="mt-3 max-w-xs text-[10px] leading-5 text-cream/40">
                {ui.footer.socialSoon[lang]}
              </p>
            )}
          </div>

          <div>
            <h2 className="text-[10px] font-medium uppercase tracking-[0.24em] text-gold-light">
              {ui.footer.quickLinks[lang]}
            </h2>
            <ul className="mt-5 space-y-2.5">
              {[
                { href: "/about", label: { hi: "आश्रम परिचय", en: "About the Ashram" } },
                { href: "/mahant-ji", label: { hi: "गुरु जी", en: "Guru Ji" } },
                { href: "/events", label: { hi: "उत्सव एवं कार्यक्रम", en: "Festivals & events" } },
                { href: "/gallery", label: { hi: "गैलरी", en: "Gallery" } },
                { href: "/temples", label: { hi: "मंदिर", en: "Temples" } },
                { href: "/news", label: { hi: "सूचनाएँ", en: "Announcements" } },
                { href: "/donate", label: { hi: "सेवा एवं दान", en: "Seva & donation" } },
                { href: "/contact", label: { hi: "संपर्क", en: "Contact" } },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={localizedPath(lang, item.href)}
                    className="text-[12px] text-cream/60 transition-colors hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {item.label[lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[10px] font-medium uppercase tracking-[0.24em] text-gold-light">
              {ui.footer.services[lang]}
            </h2>
            <ul className="mt-5 space-y-2.5">
              {serviceNavigation.slice(0, 7).map((item) => (
                <li key={item.href}>
                  <Link
                    href={localizedPath(lang, item.href)}
                    className="text-[12px] text-cream/60 transition-colors hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {item.label[lang]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[10px] font-medium uppercase tracking-[0.24em] text-gold-light">
              {ui.footer.reachUs[lang]}
            </h2>
            <address className="mt-5 space-y-3.5 not-italic">
              <p className="flex items-start gap-2.5 text-[12px] leading-6 text-cream/60">
                <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                {siteSettings.address[lang]}
              </p>
              <a
                href={`tel:${siteSettings.phoneHref}`}
                className="flex items-center gap-2.5 text-[12px] text-cream/60 transition-colors hover:text-gold-light"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                {siteSettings.phone}
              </a>
              <a
                href={`mailto:${siteSettings.email}`}
                className="flex items-center gap-2.5 text-[12px] text-cream/60 transition-colors hover:text-gold-light"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                {siteSettings.email}
              </a>
            </address>
            <Link
              href={localizedPath(lang, "/contact")}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/35 px-4 py-2 text-[11px] text-gold-light transition-colors hover:bg-gold hover:text-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {ui.common.directions[lang]}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <Ornament light className="mt-14 opacity-60" />

        <div className="mt-8 flex flex-col gap-4 border-t border-cream/10 pt-6 text-[10px] leading-5 text-cream/40 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {lang === "hi" ? "महर्षि मंगल गिरि आश्रम" : "Maharshi Mangal Giri Ashram"}.{" "}
            {ui.footer.copyright[lang]}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={localizedPath(lang, "/privacy")} className="transition-colors hover:text-gold-light">
              {ui.footer.privacy[lang]}
            </Link>
            <Link href={localizedPath(lang, "/admin")} className="transition-colors hover:text-gold-light">
              {ui.footer.admin[lang]}
            </Link>
            <span className="hidden max-w-md text-cream/30 lg:block">
              {ui.footer.disclaimer[lang]}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Home,
  Flame,
  Radio,
  HeartHandshake,
  Languages,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import type { Lang, NavItem, SiteSettings } from "@/lib/types";
import {
  localizedPath,
  navItems,
  switchLanguagePath,
} from "@/lib/site";
import { ui } from "@/lib/ui";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

function LanguageSwitcher({
  lang,
  pathname,
  compact = false,
}: {
  lang: Lang;
  pathname: string;
  compact?: boolean;
}) {
  return (
    <div
      role="group"
      className={cn(
        "inline-flex items-center rounded-full border border-cream/25 bg-cream/[0.06] p-0.5",
        compact && "border-maroon/15 bg-cream-deep/70",
      )}
      aria-label={ui.common.language[lang]}
    >
      <Languages
        className={cn(
          "ml-2 h-3.5 w-3.5",
          compact ? "text-muted" : "text-gold-light",
        )}
        strokeWidth={1.7}
        aria-hidden="true"
      />
      {(["hi", "en"] as const).map((code) => (
        <Link
          key={code}
          href={switchLanguagePath(pathname, code)}
          hrefLang={code}
          aria-current={lang === code ? "page" : undefined}
          className={cn(
            "ml-1 rounded-full px-3 py-1.5 text-xs font-medium tracking-wider transition-colors first:ml-1.5",
            lang === code
              ? compact
                ? "bg-maroon text-cream"
                : "bg-gold text-maroon-deep"
              : compact
                ? "text-muted hover:text-maroon"
                : "text-cream/65 hover:text-cream",
          )}
        >
          {code === "hi" ? "हिं" : "EN"}
        </Link>
      ))}
    </div>
  );
}

export function Header({
  lang,
  siteSettings,
  items = navItems,
}: {
  lang: Lang;
  siteSettings: SiteSettings;
  items?: NavItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [liveVisible, setLiveVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab") return;
      const targets = document.querySelectorAll<HTMLElement>("#mobile-navigation a[href], #mobile-navigation button");
      const first = targets[0], last = targets[targets.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 1280px)");
    const closeOnDesktop = () => { if (wide.matches) setOpen(false); };
    wide.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      wide.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
    setLiveVisible(false);
  }, [pathname]);

  useEffect(() => {
    const broadcast = document.getElementById("live-katha");
    if (!broadcast || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setLiveVisible(entry.isIntersecting), {
      rootMargin: "-15% 0px -60% 0px",
    });
    observer.observe(broadcast);
    return () => observer.disconnect();
  }, [pathname]);

  const openMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    menuButtonRef.current = event.currentTarget;
    setOpen(true);
  };

  const onBroadcast = pathname === localizedPath(lang, "/") && liveVisible;
  const quickLinks = [
    { path: "/", label: lang === "hi" ? "मुख्य पृष्ठ" : "Home", icon: Home },
    { path: "/daily-darshan", label: lang === "hi" ? "दर्शन" : "Darshan", icon: Flame },
    { path: "/#live-katha", label: lang === "hi" ? "लाइव" : "Live", icon: Radio },
    { path: "/donate", label: lang === "hi" ? "दान" : "Donate", icon: HeartHandshake },
  ];

  const isActive = (href: string, children?: { href: string }[]) => {
    if (href === "/") return pathname === localizedPath(lang);
    const base = localizedPath(lang, href);
    if (pathname.startsWith(base)) return true;
    return Boolean(children?.some((child) => pathname.startsWith(localizedPath(lang, child.href))));
  };

  return (
    <>
      <div className="relative z-[60] border-b border-gold/20 bg-maroon-deep text-cream print:hidden">
        <div className="container-shell flex min-h-9 items-center justify-between gap-4 py-1.5">
          <div className="flex min-w-0 items-center gap-4 text-xs sm:text-[13px]">
            <span className="hidden items-center gap-1.5 text-cream/75 sm:inline-flex">
              <MapPin className="h-3 w-3 text-gold-light" aria-hidden="true" />
              {siteSettings.locationLine[lang]}
            </span>
            <a
              href={`tel:${siteSettings.phoneHref}`}
              className="inline-flex items-center gap-1.5 text-cream/80 transition-colors hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <Phone className="h-3 w-3 text-gold-light" aria-hidden="true" />
              {siteSettings.phone}
            </a>
            <a
              href={`mailto:${siteSettings.email}`}
              className="hidden items-center gap-1.5 text-cream/75 transition-colors hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light md:inline-flex"
            >
              <Mail className="h-3 w-3 text-gold-light" aria-hidden="true" />
              {siteSettings.email}
            </a>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher lang={lang} pathname={pathname} />
            <span className="hidden text-[10px] uppercase tracking-[0.16em] text-cream/75 lg:inline">
              {lang === "hi" ? "आधिकारिक वेबसाइट" : "Official website"}
            </span>
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-50 border-b border-line/70 bg-cream/95 backdrop-blur-md transition-shadow duration-300 print:hidden",
          scrolled && "shadow-[0_12px_35px_-28px_rgba(74,28,28,0.55)]",
        )}
      >
        <div className="container-shell flex min-h-[64px] items-center justify-between gap-3 py-2 sm:min-h-[74px] sm:gap-5">
          <Logo lang={lang} />

          <nav
            className="hidden items-center gap-0.5 xl:flex"
            aria-label={lang === "hi" ? "मुख्य नेविगेशन" : "Main navigation"}
          >
            {items.map((item) => {
              const active = isActive(item.href, item.children);
              return (
                <div key={item.href} className="group relative">
                  <Link
                    href={localizedPath(lang, item.href)}
                    className={cn(
                      "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2",
                      active
                        ? "bg-cream-deep text-maroon"
                        : "text-ink/75 hover:bg-cream-deep/70 hover:text-maroon",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label[lang]}
                    {item.children && (
                      <ChevronDown
                        className="h-3 w-3 text-gold-dark transition-transform group-hover:rotate-180"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                  {item.children && (
                    <div className="invisible absolute left-0 top-full z-50 w-64 translate-y-1 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                      <div className="overflow-hidden rounded-2xl border border-line bg-cream p-2 shadow-soft">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={localizedPath(lang, child.href)}
                            className="block rounded-xl px-3 py-2.5 text-[12px] leading-5 text-ink/75 transition-colors hover:bg-cream-deep hover:text-maroon focus-visible:bg-cream-deep focus-visible:outline-none"
                          >
                            {child.label[lang]}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href={localizedPath(lang, "/contact")}
              className="hidden min-h-10 items-center whitespace-nowrap rounded-full border border-maroon bg-maroon px-4 text-[12px] font-medium tracking-wide text-cream transition-colors hover:border-maroon-deep hover:bg-maroon-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark focus-visible:ring-offset-2 lg:inline-flex"
            >
              {lang === "hi" ? "दर्शन हेतु संपर्क" : "Plan a visit"}
            </Link>
            <button
              type="button"
              onClick={openMenu}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-maroon/20 text-maroon transition-colors hover:border-maroon/50 hover:bg-cream-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark xl:hidden"
              aria-label={ui.common.menu[lang]}
              aria-expanded={open}
              aria-controls="mobile-navigation"
            >
              <Menu className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <nav className="mobile-dock" aria-label={lang === "hi" ? "त्वरित विकल्प" : "Quick links"}>
        {quickLinks.map(({ path, label, icon: Icon }) => {
          const href = path === "/#live-katha" ? localizedPath(lang, "/") + "#live-katha" : localizedPath(lang, path);
          return (
            <Link key={path} href={href} aria-current={onBroadcast ? (path === "/#live-katha" ? "location" : undefined) : pathname === href ? "page" : undefined}>
              <Icon aria-hidden size={22} strokeWidth={1.75} />
              {label}
            </Link>
          );
        })}
        <button type="button" onClick={openMenu} aria-expanded={open} aria-controls="mobile-navigation">
          <Menu size={22} strokeWidth={1.75} aria-hidden />
          {lang === "hi" ? "मेन्यू" : "Menu"}
        </button>
      </nav>
      {open && (
        <div
          id="mobile-navigation"
          onClick={event => { if ((event.target as Element).closest("a")) setOpen(false); }}
          className="fixed inset-0 z-[90] flex flex-col bg-cream print:hidden xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={lang === "hi" ? "मोबाइल नेविगेशन" : "Mobile navigation"}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <Logo lang={lang} compact />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-maroon/20 text-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-dark"
              aria-label={ui.common.close[lang]}
            >
              <X className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-6">
            <nav
              className="mx-auto max-w-lg"
              aria-label={lang === "hi" ? "मोबाइल मुख्य नेविगेशन" : "Mobile main navigation"}
            >
              <ul className="divide-y divide-line/70">
                {items.map((item) => {
                  const active = isActive(item.href, item.children);
                  return (
                  <li key={item.href} className="py-1">
                    <Link
                      href={localizedPath(lang, item.href)}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-2 py-3 font-heading text-lg transition-colors",
                        active
                          ? "text-saffron-deep"
                          : "text-maroon hover:bg-cream-deep",
                      )}
                    >
                      {item.label[lang]}
                      <span className="text-gold-dark" aria-hidden="true">
                        →
                      </span>
                    </Link>
                    {item.children && (
                      <div className="mb-2 ml-3 border-l border-gold/30 pl-4">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={localizedPath(lang, child.href)}
                            onClick={() => setOpen(false)}
                            aria-current={pathname.startsWith(localizedPath(lang, child.href)) ? "page" : undefined}
                            className="block py-2 text-[13px] text-muted transition-colors hover:text-maroon"
                          >
                            {child.label[lang]}
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                  );
                })}
              </ul>

              <div className="mt-6">
                <Link
                  href={localizedPath(lang, "/contact")}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-maroon px-5 text-[13px] font-medium text-cream transition-colors hover:bg-maroon-deep"
                >
                  {lang === "hi" ? "दर्शन हेतु संपर्क" : "Plan a visit"}
                </Link>
              </div>

              <div className="mt-8 rounded-3xl border border-line bg-cream-deep/60 p-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-saffron-deep">
                  {lang === "hi" ? "संपर्क" : "Contact"}
                </p>
                <a
                  href={`tel:${siteSettings.phoneHref}`}
                  className="mt-3 flex items-center gap-3 font-heading text-lg text-maroon"
                >
                  <Phone className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  {siteSettings.phone}
                </a>
                <a
                  href={`mailto:${siteSettings.email}`}
                  className="mt-2 flex items-center gap-3 text-[13px] text-muted"
                >
                  <Mail className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  {siteSettings.email}
                </a>
                <p className="mt-3 flex items-start gap-3 text-[12px] leading-5 text-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                  {siteSettings.address[lang]}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <span className="text-[11px] text-muted">{ui.common.language[lang]}</span>
                  <LanguageSwitcher lang={lang} pathname={pathname} compact />
                </div>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}

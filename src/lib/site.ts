import type { Localized, NavItem, SiteSettings } from "./types";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
const vercelUrl = process.env.VERCEL_URL?.trim();

export const siteUrl = (
  (configuredSiteUrl &&
  !(process.env.VERCEL && configuredSiteUrl.includes("localhost"))
    ? configuredSiteUrl
    : vercelProductionUrl
      ? `https://${vercelProductionUrl}`
      : vercelUrl
        ? `https://${vercelUrl}`
        : "") || "http://localhost:3000"
).replace(/\/$/, "");

export const languages = ["hi", "en"] as const;
export const defaultLanguage = "hi";

export const ashram = {
  name: {
    hi: "महर्षि मंगल गिरि आश्रम",
    en: "Maharshi Mangal Giri Ashram",
  } satisfies Localized,
  shortName: {
    hi: "मंगल गिरि आश्रम",
    en: "Mangal Giri Ashram",
  } satisfies Localized,
  spiritualHead: {
    hi: "महंत दिव्यगिरि जी महाराज",
    en: "Mahant Divyagiri Ji Maharaj",
  } satisfies Localized,
  predecessor: {
    hi: "ब्रह्मलीन श्री शिवगिरि जी महाराज",
    en: "Bramhaleen Shiv Giri Ji Maharaj",
  } satisfies Localized,
  tagline: {
    hi: "आध्यात्मिक शांति, श्रद्धा और सनातन संस्कृति का पावन केंद्र",
    en: "A sacred centre of spiritual peace, devotion and Sanatan culture",
  } satisfies Localized,
};

export const settings: SiteSettings = {
  phone: "+91 9580094376",
  phoneHref: "+919580094376",
  email: "mmgahirori@gmail.com",
  whatsappHref: "https://wa.me/919580094376",
  address: {
    hi: "अहिरोरी, हरदोई, उत्तर प्रदेश, भारत",
    en: "Ahirori, Hardoi, Uttar Pradesh, India",
  },
  locationLine: {
    hi: "अहिरोरी • हरदोई • उत्तर प्रदेश",
    en: "Ahirori • Hardoi • Uttar Pradesh",
  },
  mapQuery:
    "Maharshi Mangal Giri Ashram, Ahirori, Hardoi, Uttar Pradesh, India",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Maharshi%20Mangal%20Giri%20Ashram%2C%20Ahirori%2C%20Hardoi%2C%20Uttar%20Pradesh%2C%20India&z=12&output=embed",
  youtubeChannelId: "",
  socialSectionEnabled: true,
  socials: {
    youtube: "",
    facebook: "",
    instagram: "",
    whatsapp: "https://wa.me/919580094376",
  },
};

export const navItems: NavItem[] = [
  {
    href: "/",
    label: { hi: "मुख्य पृष्ठ", en: "Home" },
  },
  {
    href: "/mahant-ji",
    label: { hi: "गुरु जी", en: "Guru Ji" },
    children: [
      {
        href: "/mahant-ji",
        label: {
          hi: "ब्रह्मलीन श्री शिवगिरि जी",
          en: "Bramhaleen Shiv Giri Ji",
        },
      },
      {
        href: "/spiritual-head",
        label: {
          hi: "महंत दिव्यगिरि जी",
          en: "Mahant Divyagiri Ji",
        },
      },
    ],
  },
  {
    href: "/services",
    children: [
      {href: "/seva", label: {hi:"पूजा एवं सेवा अनुरोध",en:"Puja & seva requests"}},
      {href: "/seva?type=status", label: {hi:"अनुरोध की स्थिति",en:"Check request status"}},
      {href: "/daily-darshan", label: {hi:"दैनिक दर्शन व पंचांग", en:"Daily darshan & Panchang"}},
      {href: "/services/darshan", label: {hi:"दर्शन की योजना", en:"Plan a visit"}},
    ],
    label: { hi: "सेवाएँ", en: "Services" },
  },
  {
    href: "/events",
    label: { hi: "उत्सव एवं कार्यक्रम", en: "Festivals & Events" },
  },
  {
    href: "/gallery",
    label: { hi: "गैलरी", en: "Gallery" },
  },
  {
    href: "/temples",
    label: { hi: "मंदिर", en: "Temples" },
  },
  {
    href: "/about",
    label: { hi: "आश्रम परिचय", en: "About" },
  },
  {
    href: "/news",
    label: { hi: "सूचनाएँ", en: "News" },
  },
  {
    href: "/donate",
    label: { hi: "सेवा एवं दान", en: "Seva & Donation" },
  },
  {
    href: "/contact",
    label: { hi: "संपर्क", en: "Contact" },
  },
];

export const serviceNavigation: NavItem[] = [
  { href: "/services/darshan", label: { hi: "दर्शन", en: "Darshan" } },
  { href: "/services/puja", label: { hi: "पूजा", en: "Puja" } },
  { href: "/services/yagya", label: { hi: "यज्ञ", en: "Yagya" } },
  {
    href: "/services/shivpuran-katha",
    label: { hi: "शिवपुराण कथा", en: "Shivpuran Katha" },
  },
  {
    href: "/services/festivals",
    label: { hi: "धार्मिक उत्सव", en: "Religious Festivals" },
  },
  { href: "/services/bhandara", label: { hi: "भंडारा", en: "Bhandara" } },
  { href: "/services/gadi-pujan", label: { hi: "गद्दी पूजन", en: "Gadi Pujan" } },
  { href: "/services/vivaah", label: { hi: "विवाह", en: "Vivaah" } },
  { href: "/services/jaap", label: { hi: "जाप", en: "Jaap" } },
];

export function localizedPath(lang: string, path = ""): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${lang}${clean}`;
}

export function mahantProfilePath(slug: string): string {
  if (slug === "mahant-ji") return "/mahant-ji";
  if (slug === "spiritual-head") return "/spiritual-head";
  return `/mahant-ji/${slug}`;
}

export function otherLanguage(lang: string): "hi" | "en" {
  return lang === "hi" ? "en" : "hi";
}

export function switchLanguagePath(pathname: string, nextLang: "hi" | "en"): string {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] === "hi" || parts[0] === "en") {
    parts[0] = nextLang;
  } else {
    parts.unshift(nextLang);
  }
  return `/${parts.join("/")}`;
}

export function whatsappLink(
  message?: string,
  config: SiteSettings = settings,
): string {
  if (!message) return config.whatsappHref;
  return `${config.whatsappHref}?text=${encodeURIComponent(message)}`;
}

export function mapsLink(config: SiteSettings = settings): string {
  if (config.mapPin) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(config.mapPin)}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    config.mapQuery,
  )}`;
}

export function getSocialLinks(config: SiteSettings = settings) {
  return [
    {
      key: "youtube" as const,
      label: "YouTube",
      href: config.socials.youtube,
    },
    {
      key: "facebook" as const,
      label: "Facebook",
      href: config.socials.facebook,
    },
    {
      key: "instagram" as const,
      label: "Instagram",
      href: config.socials.instagram,
    },
    {
      key: "whatsapp" as const,
      label: "WhatsApp",
      href: config.socials.whatsapp,
    },
  ];
}

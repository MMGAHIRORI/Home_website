export type Lang = "hi" | "en";

export type Localized<T = string> = {
  hi: T;
  en: T;
};

export type ServiceIcon =
  | "darshan"
  | "puja"
  | "yagya"
  | "katha"
  | "festival"
  | "bhandara"
  | "gadi"
  | "vivaah"
  | "jaap";

export type ServiceCategory = "daily" | "ceremony" | "community";

export interface Service {
  slug: string;
  title: Localized;
  englishTitle: string;
  category: ServiceCategory;
  icon: ServiceIcon;
  short: Localized;
  intro: Localized;
  paragraphs: Localized<string[]>;
  highlights: Localized<string[]>;
  image?: string;
  imageAlt?: Localized;
  imageCaption?: Localized;
  note?: Localized;
}

export type GalleryCategory =
  | "mahant"
  | "darshan"
  | "festivals"
  | "katha"
  | "bhandara"
  | "ashram"
  | "videos";

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  src: string;
  width: number;
  height: number;
  alt: Localized;
  caption: Localized;
  dateLabel?: Localized;
}

export interface VideoItem {
  id: string;
  youtubeId: string;
  title: Localized;
  description?: Localized;
}

export type EventStatus = "upcoming" | "past";

export interface AshramEvent {
  slug: string;
  title: Localized;
  summary: Localized;
  description: Localized<string[]>;
  dateISO: string | null;
  dateNote: Localized;
  location: Localized;
  image?: string;
  imageAlt?: Localized;
  status: EventStatus;
  registrationOpen?: boolean;
  featured?: boolean;
}

export interface NewsItem {
  slug: string;
  title: Localized;
  excerpt: Localized;
  body: Localized<string[]>;
  publishedAt: string | null;
  category: Localized;
  image?: string;
  imageAlt?: Localized;
  featured?: boolean;
}

export interface SiteSettings {
  phone: string;
  phoneHref: string;
  email: string;
  whatsappHref: string;
  address: Localized;
  locationLine: Localized;
  mapPin?: string;
  darshan?: Localized;
  aarti?: Localized;
  routineAarti?: Localized;
  aartiNote?: Localized;
  mapQuery: string;
  mapEmbedUrl: string;
  youtubeChannelId: string;
  socialSectionEnabled: boolean;
  socials: {
    youtube: string;
    facebook: string;
    instagram: string;
    whatsapp: string;
  };
}

export interface NavItem {
  href: string;
  label: Localized;
  children?: NavItem[];
}

export interface BreadcrumbItem {
  label: Localized;
  href?: string;
}

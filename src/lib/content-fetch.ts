import { programmeFeed, refreshVideos } from "./broadcasts";
import { cache } from "react";
import { indiaDay, shiftDay, scheduleFor, type Darshan, type ScheduleRow } from "./daily";
import { validatedPin, profileLink, scheduleEvents } from "./visitor";
import type {
  AshramEvent,
  EventStatus,
  GalleryCategory,
  GalleryItem,
  Lang,
  Localized,
  NewsItem,
  SiteSettings,
} from "@/lib/types";
import {
  type LiveKathaData,
  type LiveKathaEntry,
  type LivePlatform,
  type LiveStatus,
  isPublicStreamUrl,
  isSafeHttpsUrl,
} from "@/lib/live-stream";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";
import {
  aboutPage,
  donatePage,
  homePage,
  mahantPage,
  spiritualHeadPage,
} from "@/content/pages";
import { events } from "@/content/events";
import { galleryItems } from "@/content/gallery";
import { news } from "@/content/news";
import { temples, type Temple } from "@/content/temples";
import { settings } from "@/lib/site";

/**
 * Supabase-backed content reads.
 *
 * Every loader treats the static content in `src/content` as the baseline and
 * layers published Supabase rows on top. This keeps the website complete while
 * the Ashram is still filling the CMS, and it means a partially filled row can
 * never blank out an existing section.
 */

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Accept only public HTTPS URLs when reading CMS settings. Constraints also
 * enforce this in the database, but old rows must never become a javascript:
 * link or an unsafe iframe source on the public site.
 */
function safeHttps(value: unknown): string {
  const raw = clean(value);
  return raw && isSafeHttpsUrl(raw) ? raw : "";
}

function safeImage(value: unknown): string | undefined {
  const raw = clean(value);
  if (!raw) return undefined;
  if (/^https:\/\//i.test(raw) || raw.startsWith("/")) return raw;
  if (/^(images|brand)\//i.test(raw)) return `/${raw}`;
  return undefined;
}

function lines(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => clean(item)).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function pair(hi: unknown, en: unknown): Localized | null {
  const hiText = clean(hi);
  const enText = clean(en);
  if (!hiText && !enText) return null;
  return { hi: hiText || enText, en: enText || hiText };
}

function localizedLines(hi: unknown, en: unknown): Localized<string[]> | null {
  const hiLines = lines(hi);
  const enLines = lines(en);
  if (hiLines.length === 0 && enLines.length === 0) return null;
  return {
    hi: hiLines.length > 0 ? hiLines : enLines,
    en: enLines.length > 0 ? enLines : hiLines,
  };
}

function joinedLines(hi: unknown, en: unknown): Localized | null {
  const grouped = localizedLines(hi, en);
  if (!grouped) return null;
  return {
    hi: grouped.hi.join("\n\n"),
    en: grouped.en.join("\n\n"),
  };
}

/**
 * Read weekly aarti times and date overrides for the next seven local days.
 */
export const getSchedule = cache(async (today: string): Promise<ScheduleRow[]> => {
  const db = createSupabaseServerClient();
  if (!db) return [];
  try {
    const {data, error} = await db.from("aarti_schedule")
      .select("day,weekday,morning,evening,cancelled,note_hi,note_en").eq("published",true)
      .or(`day.is.null,and(day.gte.${today},day.lte.${shiftDay(today,6)})`);
    return error ? [] : (data ?? []) as ScheduleRow[];
  } catch { return []; }
});

export const getDarshan = cache(async (day: string, exact = false): Promise<Darshan[]> => {
  const db = createSupabaseServerClient();
  if (!db || day > indiaDay()) return [];
  try {
    const query = db.from("daily_darshan").select("day,session,src,caption_hi,caption_en")
      .eq("published",true);
    const {data, error} = await (exact ? query.eq("day",day) : query.lte("day",day))
      .order("day",{ascending:false}).order("session",{ascending:true}).limit(exact ? 2 : 28);
    if (error) return [];
    return ((data ?? []) as Darshan[]).filter(row => row.src.startsWith("/images/") || safeHttps(row.src));
  } catch { return []; }
});

export const getSiteSettings = cache(async (lang: Lang): Promise<SiteSettings> => {
  const today = indiaDay();
  const [base, rows] = await Promise.all([loadSiteSettings(lang), getSchedule(today)]);
  const current = scheduleFor(today, rows, base.aarti);
  return {...base, routineAarti: base.aarti, aarti: current.hours, aartiNote: current.note};
});

async function loadSiteSettings(lang: Lang): Promise<SiteSettings> {
  void lang;
  if (!isSupabaseConfigured) return settings;

  const supabase = createSupabaseServerClient();
  if (!supabase) return settings;

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();

    if (error || !data) return settings;

    const phone = clean(data.phone) || settings.phone;
    const digits = phone.replace(/\D/g, "");
    const phoneHref =
      clean(data.phone_href) ||
      (digits ? `+${digits}` : settings.phoneHref);
    const whatsappHref =
      safeHttps(data.whatsapp_href) ||
      (digits ? `https://wa.me/${digits}` : settings.whatsappHref);
    const mapPin = validatedPin(data.map_pin);
    const channel = clean(data.youtube_channel_id);
    const youtubeChannelId = /^UC[A-Za-z0-9_-]{22}$/.test(channel) ? channel : settings.youtubeChannelId;
    const youtubeUrl =
      profileLink("youtube", data.youtube_url) ||
      settings.socials.youtube ||
      (youtubeChannelId
        ? `https://www.youtube.com/channel/${youtubeChannelId}`
        : "");

    return {
      phone,
      phoneHref,
      email: clean(data.email) || settings.email,
      whatsappHref,
      address: pair(data.address_hi, data.address_en) ?? settings.address,
      locationLine:
        pair(data.location_line_hi, data.location_line_en) ?? settings.locationLine,
      darshan: pair(data.darshan_hi, data.darshan_en) ?? undefined,
      aarti: pair(data.aarti_hi, data.aarti_en) ?? undefined,
      mapPin,
      mapQuery: clean(data.map_query) || settings.mapQuery,
      mapEmbedUrl: mapPin ? `https://www.google.com/maps?q=${encodeURIComponent(mapPin)}&z=17&output=embed` : safeHttps(data.map_embed_url) || settings.mapEmbedUrl,
      youtubeChannelId,
      socialSectionEnabled: data.social_section_enabled !== false,
      socials: {
        ...settings.socials,
        youtube: youtubeUrl,
        facebook: profileLink("facebook", data.facebook_url) || settings.socials.facebook,
        instagram: profileLink("instagram", data.instagram_url) || settings.socials.instagram,
        whatsapp: whatsappHref,
      },
    };
  } catch {
    return settings;
  }
}

/**
 * Fetch published live-katha sessions.
 *
 * Administrators explicitly set each session's status, so the public page never
 * has to guess from free-text fields. Invalid or incomplete rows are skipped
 * rather than shown as broken players.
 */
export async function getLiveKathaData(): Promise<LiveKathaData> {
  const empty: LiveKathaData = {
    entries: [],
    live: null,
    upcoming: [],
    previous: [],
    featured: null,
  };

  if (!isSupabaseConfigured) return empty;

  const supabase = createSupabaseServerClient();
  if (!supabase) return empty;

  try {
    const { data, error } = await supabase
      .from("live_streams")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("scheduled_at", { ascending: false, nullsFirst: false });

    if (error || !data) return empty;

    const entries = data
      .map((row: Record<string, unknown>): LiveKathaEntry | null => {
        const title = pair(row.title_hi, row.title_en);
        if (!title) return null;

        const platform: LivePlatform =
          row.platform === "facebook" || row.platform === "external"
            ? row.platform
            : "youtube";

        const scheduledAt = clean(row.scheduled_at);
        const rawStreamUrl = clean(row.stream_url);
        const streamUrl = isPublicStreamUrl(rawStreamUrl) ? rawStreamUrl : "";
        let status: LiveStatus =
          row.status === "live" || row.status === "ended"
            ? row.status
            : "scheduled";

        // A live badge without a playable public URL would be misleading.
        if (status === "live" && !streamUrl) status = "scheduled";

        const rawRecordingUrl = clean(row.recording_url);
        const recordingUrl = isPublicStreamUrl(rawRecordingUrl)
          ? rawRecordingUrl
          : "";

        return {
          id: clean(row.id) || `${platform}-${streamUrl}`,
          title,
          speaker:
            pair(row.speaker_hi, row.speaker_en) ?? { hi: "", en: "" },
          description:
            localizedLines(row.description_hi, row.description_en) ?? {
              hi: [],
              en: [],
            },
          platform,
          streamUrl,
          streamId: clean(row.stream_id),
          thumbnailUrl: safeImage(row.thumbnail_url),
          status,
          scheduledAt:
            scheduledAt && Number.isFinite(new Date(scheduledAt).getTime())
              ? scheduledAt
              : null,
          recordingUrl,
        };
      })
      .filter((entry): entry is LiveKathaEntry => entry !== null);

    return programmeFeed(await refreshVideos(entries));
  } catch {
    return empty;
  }
}

export interface YouTubeVideo {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  publishedAt: string;
}

/**
 * Optional latest-video feed. It only runs when both a channel ID and a
 * server-only YouTube Data API key are configured, and it never invents or
 * caches fake activity.
 */
export async function getYouTubeVideos(
  channelId: string,
): Promise<YouTubeVideo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey || !/^UC[A-Za-z0-9_-]{22}$/.test(channelId)) return [];

  try {
    const params = new URLSearchParams({
      part: "snippet",
      channelId,
      maxResults: "3",
      order: "date",
      type: "video",
      key: apiKey,
    });

    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/search?${params.toString()}`,
      { next: { revalidate: 3600 } },
    );

    if (!response.ok) return [];
    const payload = (await response.json()) as {
      items?: Array<{
        id?: { videoId?: string };
        snippet?: {
          title?: string;
          publishedAt?: string;
          thumbnails?: Record<string, { url?: string }>;
        };
      }>;
    };

    return (payload.items ?? [])
      .map((item): YouTubeVideo | null => {
        const id = item.id?.videoId;
        const title = item.snippet?.title?.trim();
        if (!id || !title) return null;

        const thumb =
          item.snippet?.thumbnails?.high?.url ??
          item.snippet?.thumbnails?.medium?.url ??
          item.snippet?.thumbnails?.default?.url ??
          "";

        return {
          id,
          title,
          url: `https://www.youtube.com/watch?v=${id}`,
          thumbnail: isSafeHttpsUrl(thumb) ? thumb : "",
          publishedAt: item.snippet?.publishedAt ?? "",
        };
      })
      .filter((video): video is YouTubeVideo => video !== null);
  } catch {
    return [];
  }
}

/**
 * Fetch homepage content from Supabase, falling back to static content.
 */
export async function getHomePage(lang: Lang) {
  void lang;
    const defaults = {
    ...homePage,
    primaryCtaHref: "/services/darshan",
    tertiaryCtaHref: "/contact",
    heroImage: "/images/baba-bhuthnath.webp",
    seva: {
      ...homePage.seva,
      primaryCtaHref: "/donate",
      image: "/images/seva-detail.webp",
    },
  };
  if (!isSupabaseConfigured) return defaults;

  const supabase = createSupabaseServerClient();
  if (!supabase) return defaults;

  try {
    const { data, error } = await supabase
      .from("homepage_content")
      .select("*")
      .eq("published", true);

    if (error || !data || data.length === 0) return defaults;

    const rowsBySection: Record<string, Record<string, unknown>> = {};
    for (const row of data) {
      const key = clean(row.section_key);
      if (key) rowsBySection[key] = row;
    }

    const hero = rowsBySection.hero;
    const servicesSection = rowsBySection.services;
    const eventsSection = rowsBySection.events;
    const gallerySection = rowsBySection.gallery;
    const newsSection = rowsBySection.news;
    const sevaSection = rowsBySection.seva;
    const contact = rowsBySection.contact;
    const liveKathaSection = rowsBySection.live_katha;

    return {
      ...homePage,
      eyebrow: homePage.eyebrow,
      title: pair(hero?.title_hi, hero?.title_en) ?? homePage.title,
      subtitle: pair(hero?.subtitle_hi, hero?.subtitle_en) ?? homePage.subtitle,
      primaryCta:
        pair(hero?.cta_label_hi, hero?.cta_label_en) ?? homePage.primaryCta,
      primaryCtaHref:
        clean(hero?.cta_href_hi) || clean(hero?.cta_href_en) || "/services/darshan",
      secondaryCta: homePage.secondaryCta,
      tertiaryCta:
        pair(contact?.cta_label_hi, contact?.cta_label_en) ??
        homePage.tertiaryCta,
      tertiaryCtaHref:
        clean(contact?.cta_href_hi) || clean(contact?.cta_href_en) || "/contact",
      heroImage: safeImage(hero?.image) ?? "/images/baba-bhuthnath.webp",
      services: {
        ...homePage.services,
        title:
          pair(servicesSection?.title_hi, servicesSection?.title_en) ??
          homePage.services.title,
        description:
          pair(servicesSection?.subtitle_hi, servicesSection?.subtitle_en) ??
          homePage.services.description,
        link:
          pair(servicesSection?.cta_label_hi, servicesSection?.cta_label_en) ??
          homePage.services.link,
      },
      events: {
        ...homePage.events,
        title:
          pair(eventsSection?.title_hi, eventsSection?.title_en) ??
          homePage.events.title,
        description:
          pair(eventsSection?.subtitle_hi, eventsSection?.subtitle_en) ??
          homePage.events.description,
        link:
          pair(eventsSection?.cta_label_hi, eventsSection?.cta_label_en) ??
          homePage.events.link,
      },
      gallery: {
        ...homePage.gallery,
        title:
          pair(gallerySection?.title_hi, gallerySection?.title_en) ??
          homePage.gallery.title,
        description:
          pair(gallerySection?.subtitle_hi, gallerySection?.subtitle_en) ??
          homePage.gallery.description,
        link:
          pair(gallerySection?.cta_label_hi, gallerySection?.cta_label_en) ??
          homePage.gallery.link,
      },
      news: {
        ...homePage.news,
        title:
          pair(newsSection?.title_hi, newsSection?.title_en) ??
          homePage.news.title,
        description:
          pair(newsSection?.subtitle_hi, newsSection?.subtitle_en) ??
          homePage.news.description,
        link:
          pair(newsSection?.cta_label_hi, newsSection?.cta_label_en) ??
          homePage.news.link,
      },
      seva: {
        ...homePage.seva,
        title:
          pair(sevaSection?.title_hi, sevaSection?.title_en) ??
          homePage.seva.title,
        description:
          pair(sevaSection?.subtitle_hi, sevaSection?.subtitle_en) ??
          homePage.seva.description,
        bullets:
          localizedLines(sevaSection?.body_hi, sevaSection?.body_en) ??
          homePage.seva.bullets,
        primaryCta:
          pair(sevaSection?.cta_label_hi, sevaSection?.cta_label_en) ??
          homePage.seva.primaryCta,
        primaryCtaHref:
          clean(sevaSection?.cta_href_hi) || clean(sevaSection?.cta_href_en) || "/donate",
        image: safeImage(sevaSection?.image) ?? "/images/seva-detail.webp",
      },
      contact: {
        ...homePage.contact,
        title:
          pair(contact?.title_hi, contact?.title_en) ?? homePage.contact.title,
        description:
          pair(contact?.subtitle_hi, contact?.subtitle_en) ??
          homePage.contact.description,
      },
      liveKatha: {
        ...homePage.liveKatha,
        isLive:
          liveKathaSection?.is_live === true &&
          liveKathaSection?.published === true,
        eyebrow:
          pair(liveKathaSection?.subtitle_hi, liveKathaSection?.subtitle_en) ??
          homePage.liveKatha.eyebrow,
        title:
          pair(liveKathaSection?.title_hi, liveKathaSection?.title_en) ??
          homePage.liveKatha.title,
        description:
          joinedLines(liveKathaSection?.body_hi, liveKathaSection?.body_en) ??
          homePage.liveKatha.description,
        image: safeImage(liveKathaSection?.image),
        imageAlt:
          pair(
            liveKathaSection?.image_alt_hi,
            liveKathaSection?.image_alt_en,
          ) ?? homePage.liveKatha.imageAlt,
        ctaLabel:
          pair(liveKathaSection?.cta_label_hi, liveKathaSection?.cta_label_en) ??
          homePage.liveKatha.ctaLabel,
        ctaHref:
          clean(liveKathaSection?.cta_href_hi) ||
          clean(liveKathaSection?.cta_href_en) ||
          homePage.liveKatha.ctaHref,
      },
    };
  } catch {
    return defaults;
  }
}

/**
 * Fetch events from Supabase, layered over the static programme list.
 */
export async function getEvents(lang: Lang): Promise<AshramEvent[]> {
  return scheduleEvents(await loadEvents(lang));
}

async function loadEvents(lang: Lang): Promise<AshramEvent[]> {
  void lang;
  if (!isSupabaseConfigured) return events;

  const supabase = createSupabaseServerClient();
  if (!supabase) return events;

  try {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("date_iso", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) return events;
    if (!data || data.length === 0) return [];

    const staticBySlug = new Map(events.map((event) => [event.slug, event]));

    const remote = data
      .map((event: Record<string, unknown>): AshramEvent | null => {
        const slug = clean(event.slug);
        const title = pair(event.title_hi, event.title_en);
        if (!slug || !title) return null;
        const base = staticBySlug.get(slug);

        const status: EventStatus =
          event.status === "past"
            ? "past"
            : event.status === "upcoming"
              ? "upcoming"
              : base?.status ?? "upcoming";

        return {
          slug,
          title,
          summary:
            pair(event.summary_hi, event.summary_en) ??
            base?.summary ?? { hi: "", en: "" },
          description:
            localizedLines(event.description_hi, event.description_en) ??
            base?.description ?? {
              hi: [],
              en: [],
            },
          registrationOpen: event.registration_open === true,
          dateISO: clean(event.date_iso) || null,
          dateNote:
            pair(event.date_note_hi, event.date_note_en) ??
            base?.dateNote ?? { hi: "", en: "" },
          location:
            pair(event.location_hi, event.location_en) ??
            base?.location ?? { hi: "", en: "" },
          image: safeImage(event.image) ?? base?.image,
          imageAlt: base?.imageAlt,
          status,
          featured:
            typeof event.featured === "boolean"
              ? event.featured
              : base?.featured ?? false,
        };
      })
      .filter((event): event is AshramEvent => event !== null);

    return remote;
  } catch {
    return events;
  }
}

/**
 * Fetch news from Supabase, layered over the static announcements.
 */
export async function getNews(lang: Lang): Promise<NewsItem[]> {
  void lang;
  if (!isSupabaseConfigured) return news;

  const supabase = createSupabaseServerClient();
  if (!supabase) return news;

  try {
    const { data, error } = await supabase
      .from("news")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) return news;
    if (!data || data.length === 0) return [];

    const staticBySlug = new Map(news.map((item) => [item.slug, item]));

    const remote = data
      .map((item: Record<string, unknown>): NewsItem | null => {
        const slug = clean(item.slug);
        const title = pair(item.title_hi, item.title_en);
        if (!slug || !title) return null;
        const base = staticBySlug.get(slug);

        return {
          slug,
          title,
          excerpt:
            pair(item.excerpt_hi, item.excerpt_en) ??
            base?.excerpt ?? { hi: "", en: "" },
          body:
            localizedLines(item.body_hi, item.body_en) ??
            base?.body ?? { hi: [], en: [] },
          publishedAt:
            clean(item.published_at) || base?.publishedAt || null,
          category:
            pair(item.category_hi, item.category_en) ??
            base?.category ?? {
              hi: "आश्रम सूचना",
              en: "Ashram notice",
            },
          image: safeImage(item.image) ?? base?.image,
          imageAlt: base?.imageAlt,
          featured:
            typeof item.featured === "boolean"
              ? item.featured
              : base?.featured ?? false,
        };
      })
      .filter((item): item is NewsItem => item !== null);

    return remote;
  } catch {
    return news;
  }
}

/**
 * Fetch gallery items from Supabase, falling back to static content.
 */
export async function getGalleryItems(lang: Lang): Promise<GalleryItem[]> {
  void lang;
  if (!isSupabaseConfigured) return galleryItems;

  const supabase = createSupabaseServerClient();
  if (!supabase) return galleryItems;

  const categories: GalleryCategory[] = [
    "mahant",
    "darshan",
    "festivals",
    "katha",
    "bhandara",
    "ashram",
    "videos",
  ];

  try {
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return galleryItems;
    if (!data || data.length === 0) return [];

    const remote = data
      .map((item: Record<string, unknown>): GalleryItem | null => {
        const src = safeImage(item.src);
        if (!src) return null;

        const category = categories.includes(item.category as GalleryCategory)
          ? (item.category as GalleryCategory)
          : "ashram";
        const alt = pair(item.alt_hi, item.alt_en) ?? { hi: "", en: "" };

        return {
          id: clean(item.id) || src,
          category,
          src,
          width: Number(item.width) > 0 ? Number(item.width) : 1200,
          height: Number(item.height) > 0 ? Number(item.height) : 800,
          alt,
          caption: pair(item.caption_hi, item.caption_en) ?? alt,
        };
      })
      .filter((item): item is GalleryItem => item !== null);

    return remote;
  } catch {
    return galleryItems;
  }
}

/**
 * Fetch temples from Supabase.
 *
 * The Ashram may have filled only a few rows so far, so the static list acts as
 * the baseline and Supabase rows override it slug by slug. New rows created in
 * the admin panel are appended.
 */
export async function getTemples(lang: Lang): Promise<Temple[]> {
  void lang;
  if (!isSupabaseConfigured) return temples;

  const supabase = createSupabaseServerClient();
  if (!supabase) return temples;

  try {
    const { data, error } = await supabase
      .from("temples")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return temples;
    if (!data || data.length === 0) return [];

    const staticBySlug = new Map(temples.map((temple) => [temple.slug, temple]));

    const remote = data
      .map((row: Record<string, unknown>): Temple | null => {
        const slug = clean(row.slug);
        if (!slug) return null;

        const base = staticBySlug.get(slug);
        const name =
          pair(row.name_hi, row.name_en) ??
          base?.name ?? { hi: "मंदिर", en: "Temple" };
        const description = joinedLines(
          row.description_hi,
          row.description_en,
        );
        const darshan = pair(row.darshan_hi, row.darshan_en);
        const aarti = pair(row.aarti_hi, row.aarti_en);
        const image = safeImage(row.image) ?? base?.image;
        const imageAlt =
          pair(row.image_alt_hi, row.image_alt_en) ??
          (clean(row.image) && clean(row.image) !== base?.image
            ? name
            : base?.imageAlt);

        return {
          slug,
          name,
          englishName: clean(row.name_en) || name.en,
          category:
            pair(row.category_hi, row.category_en) ??
            base?.category ?? { hi: "मंदिर", en: "Temple" },
          description: description ?? base?.description ?? { hi: "", en: "" },
          details:
            darshan || aarti || base?.details
              ? {
                  darshan: darshan ?? base?.details?.darshan,
                  aarti: aarti ?? base?.details?.aarti,
                }
              : undefined,
          image,
          imageAlt,
          imageCaption:
            base?.imageCaption ?? {
              hi: name.hi,
              en: name.en,
            },
          isMain: row.is_main === true,
        };
      })
      .filter((temple): temple is Temple => temple !== null);

    return remote;
  } catch {
    return temples;
  }
}

export interface MahantProfileOverride {
  title?: Localized;
  subtitle?: Localized;
  intro?: Localized<string[]>;
  image?: string;
  portraitAlt?: Localized;
  portraitCaption?: Localized;
}

export interface MahantProfileRecord {
  slug: string;
  title: Localized;
  subtitle: Localized;
  intro: Localized<string[]>;
  image?: string;
  portraitAlt?: Localized;
  portraitCaption?: Localized;
  ctaLabel?: Localized;
  ctaHref?: string;
}

const staticMahantProfiles: MahantProfileRecord[] = [
  {
    slug: "mahant-ji",
    title: mahantPage.title,
    subtitle: mahantPage.subtitle,
    intro: mahantPage.intro,
    image: "/images/portrait-shiv-giri.webp",
    portraitAlt: mahantPage.portraitAlt,
    portraitCaption: mahantPage.portraitCaption,
  },
  {
    slug: "spiritual-head",
    title: spiritualHeadPage.title,
    subtitle: spiritualHeadPage.subtitle,
    intro: spiritualHeadPage.intro,
  },
];

/**
 * Fetch all published Mahant profiles from Supabase, falling back to the
 * static leadership profiles when Supabase is not configured or fails.
 */
export async function getMahantProfiles(): Promise<MahantProfileRecord[]> {
  if (!isSupabaseConfigured) return staticMahantProfiles;

  const supabase = createSupabaseServerClient();
  if (!supabase) return staticMahantProfiles;

  try {
    const { data, error } = await supabase
      .from("mahant_profiles")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return staticMahantProfiles;
    if (!data || data.length === 0) return [];

    const staticBySlug = new Map(
      staticMahantProfiles.map((profile) => [profile.slug, profile]),
    );

    return data
      .map((row: Record<string, unknown>): MahantProfileRecord | null => {
        const slug = clean(row.slug);
        const title = pair(row.title_hi, row.title_en);
        if (!slug || !title) return null;

        const base = staticBySlug.get(slug);
        const subtitle =
          pair(row.subtitle_hi, row.subtitle_en) ??
          base?.subtitle ?? {
            hi: "आश्रम की आध्यात्मिक परंपरा",
            en: "Spiritual tradition of the Ashram",
          };
        const intro =
          localizedLines(row.body_hi, row.body_en) ??
          base?.intro ?? {
            hi: [],
            en: [],
          };
        const image = safeImage(row.image) ?? base?.image;
        const alt = pair(row.image_alt_hi, row.image_alt_en) ?? base?.portraitAlt;
        const caption =
          pair(row.image_alt_hi, row.image_alt_en)
            ? title
            : base?.portraitCaption;

        return {
          slug,
          title,
          subtitle,
          intro,
          image,
          portraitAlt: alt,
          portraitCaption: caption,
          ctaLabel: pair(row.cta_label_hi, row.cta_label_en) ?? undefined,
          ctaHref: clean(row.cta_href_hi) || clean(row.cta_href_en) || undefined,
        };
      })
      .filter((profile): profile is MahantProfileRecord => profile !== null);
  } catch {
    return staticMahantProfiles;
  }
}

/**
 * Fetch an optional Mahant profile override from Supabase.
 */
export async function getMahantProfile(
  slug: string,
): Promise<MahantProfileOverride | null> {
  if (!isSupabaseConfigured) return null;

  const supabase = createSupabaseServerClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("mahant_profiles")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();

    if (error || !data) return null;

    const override: MahantProfileOverride = {};
    const title = pair(data.title_hi, data.title_en);
    const subtitle = pair(data.subtitle_hi, data.subtitle_en);
    const intro = localizedLines(data.body_hi, data.body_en);
    const image = safeImage(data.image);
    const alt = pair(data.image_alt_hi, data.image_alt_en);

    if (title) override.title = title;
    if (subtitle) override.subtitle = subtitle;
    if (intro) override.intro = intro;
    if (image) override.image = image;
    if (alt) {
      override.portraitAlt = alt;
      override.portraitCaption = title ?? alt;
    }

    return Object.keys(override).length > 0 ? override : null;
  } catch {
    return null;
  }
}

/**
 * Fetch About page content from Supabase, falling back to static content.
 */
export async function getAboutPage(lang: Lang) {
  void lang;
  const defaults = {
    ...aboutPage,
    intro: {
      ...aboutPage.intro,
      image: "/images/portrait-shiv-giri.webp",
      imageAlt: aboutPage.imageCaption,
    },
    significance: {
      ...aboutPage.significance,
      image: "/images/festival-invitation.webp",
      imageAlt: {
        hi: "आश्रम का उत्सव निमंत्रण — उपलब्ध पुरालेख",
        en: "The Ashram's festival invitation — an available archival piece",
      },
      imageCaption: {
        hi: "आश्रम द्वारा साझा किया गया उत्सव निमंत्रण। यह पुरालेख वेबसाइट पर उपलब्ध प्रामाणिक सामग्री के रूप में रखा गया है।",
        en: "A festival invitation shared by the Ashram. It is retained here as authentic available material.",
      },
    },
  };
  if (!isSupabaseConfigured) return defaults;

  const supabase = createSupabaseServerClient();
  if (!supabase) return defaults;

  try {
    const { data, error } = await supabase
      .from("about_content")
      .select("*")
      .eq("published", true);

    if (error || !data || data.length === 0) return defaults;

    const rowsBySection: Record<string, Record<string, unknown>> = {};
    for (const row of data) {
      const key = clean(row.section_key);
      if (key) rowsBySection[key] = row;
    }

    const introRows = localizedLines(
      rowsBySection.intro?.body_hi,
      rowsBySection.intro?.body_en,
    );
    const significanceRows = localizedLines(
      rowsBySection.significance?.body_hi,
      rowsBySection.significance?.body_en,
    );

    return {
      ...defaults,
      imageCaption:
        pair(
          rowsBySection.intro?.image_caption_hi,
          rowsBySection.intro?.image_caption_en,
        ) ?? aboutPage.imageCaption,
      intro: {
        ...defaults.intro,
        eyebrow:
          pair(
            rowsBySection.intro?.subtitle_hi,
            rowsBySection.intro?.subtitle_en,
          ) ?? aboutPage.intro.eyebrow,
        title:
          pair(rowsBySection.intro?.title_hi, rowsBySection.intro?.title_en) ??
          aboutPage.intro.title,
        paragraphs: introRows ?? aboutPage.intro.paragraphs,
        image: safeImage(rowsBySection.intro?.image) ?? defaults.intro.image,
        imageAlt:
          pair(
            rowsBySection.intro?.image_alt_hi,
            rowsBySection.intro?.image_alt_en,
          ) ?? defaults.intro.imageAlt,
      },
      mission: {
        title:
          pair(rowsBySection.mission?.title_hi, rowsBySection.mission?.title_en) ??
          aboutPage.mission.title,
        text:
          joinedLines(rowsBySection.mission?.body_hi, rowsBySection.mission?.body_en) ??
          aboutPage.mission.text,
      },
      vision: {
        title:
          pair(rowsBySection.vision?.title_hi, rowsBySection.vision?.title_en) ??
          aboutPage.vision.title,
        text:
          joinedLines(rowsBySection.vision?.body_hi, rowsBySection.vision?.body_en) ??
          aboutPage.vision.text,
      },
      significance: {
        ...defaults.significance,
        eyebrow:
          pair(
            rowsBySection.significance?.subtitle_hi,
            rowsBySection.significance?.subtitle_en,
          ) ?? aboutPage.significance.eyebrow,
        title:
          pair(
            rowsBySection.significance?.title_hi,
            rowsBySection.significance?.title_en,
          ) ?? aboutPage.significance.title,
        paragraphs: significanceRows ?? aboutPage.significance.paragraphs,
        image:
          safeImage(rowsBySection.significance?.image) ??
          defaults.significance.image,
        imageAlt:
          pair(
            rowsBySection.significance?.image_alt_hi,
            rowsBySection.significance?.image_alt_en,
          ) ?? defaults.significance.imageAlt,
        imageCaption:
          pair(
            rowsBySection.significance?.image_caption_hi,
            rowsBySection.significance?.image_caption_en,
          ) ?? defaults.significance.imageCaption,
      },
    };
  } catch {
    return defaults;
  }
}

export interface SevaPurpose {
  slug: string;
  title: Localized;
  category?: Localized;
  description: Localized<string[]>;
  ctaLabel: Localized;
  ctaHref: string;
  image?: string;
}

/**
 * Fetch donation / seva purposes from Supabase with a static fallback.
 */
export async function getDonations(lang: Lang): Promise<SevaPurpose[]> {
  void lang;
  const fallback: SevaPurpose[] = donatePage.purposes.hi.map((_, index) => ({
    slug: `seva-${index + 1}`,
    title: {
      hi: donatePage.purposes.hi[index],
      en: donatePage.purposes.en[index] ?? donatePage.purposes.hi[index],
    },
    description: { hi: [], en: [] },
    ctaLabel: { hi: "संपर्क करें", en: "Contact us" },
    ctaHref: "/contact",
  }));

  if (!isSupabaseConfigured) return fallback;

  const supabase = createSupabaseServerClient();
  if (!supabase) return fallback;

  try {
    const { data, error } = await supabase
      .from("donations")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return fallback;
    if (!data || data.length === 0) return fallback;

    const remote = data
      .map((item: Record<string, unknown>, index: number): SevaPurpose | null => {
        const title = pair(item.title_hi, item.title_en);
        if (!title) return null;

        return {
          slug: clean(item.slug) || `seva-${index + 1}`,
          title,
          category: pair(item.category_hi, item.category_en) ?? undefined,
          description:
            localizedLines(item.description_hi, item.description_en) ?? {
              hi: [],
              en: [],
            },
          ctaLabel:
            pair(item.cta_label_hi, item.cta_label_en) ?? {
              hi: "संपर्क करें",
              en: "Contact us",
            },
          ctaHref:
            clean(item.cta_href_hi) || clean(item.cta_href_en) || "/contact",
          image: safeImage(item.image),
        };
      })
      .filter((item): item is SevaPurpose => item !== null);

    return remote.length > 0 ? remote : fallback;
  } catch {
    return fallback;
  }
}

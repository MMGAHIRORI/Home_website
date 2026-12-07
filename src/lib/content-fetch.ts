"use server";

import type { Lang } from "@/lib/types";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase-server";
import { aboutPage, contactPage, donatePage, homePage, mahantPage, spiritualHeadPage } from "@/content/pages";
import { events } from "@/content/events";
import { galleryItems } from "@/content/gallery";
import { news } from "@/content/news";
import { services } from "@/content/services";
import { temples } from "@/content/temples";
import { settings } from "@/lib/site";

/**
 * Fetch site settings from Supabase, falling back to static content.
 */
export async function getSiteSettings(lang: Lang) {
  if (!isSupabaseConfigured) {
    return settings;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) return settings;

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .single();

    if (error || !data) return settings;

    return {
      phone: data.phone || settings.phone,
      phoneHref: data.phone_href || settings.phoneHref,
      email: data.email || settings.email,
      whatsappHref: data.whatsapp_href || settings.whatsappHref,
      address: {
        hi: data.address_hi || settings.address.hi,
        en: data.address_en || settings.address.en,
      },
      locationLine: {
        hi: data.location_line_hi || settings.locationLine.hi,
        en: data.location_line_en || settings.locationLine.en,
      },
      mapQuery: data.map_query || settings.mapQuery,
      mapEmbedUrl: data.map_embed_url || settings.mapEmbedUrl,
      socials: settings.socials,
    };
  } catch {
    return settings;
  }
}

/**
 * Fetch homepage content from Supabase, falling back to static content.
 */
export async function getHomePage(lang: Lang) {
  if (!isSupabaseConfigured) {
    return homePage;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) return homePage;

  try {
    const { data, error } = await supabase
      .from("homepage_content")
      .select("*")
      .eq("published", true);

    if (error || !data || data.length === 0) return homePage;

    // Build a homePage-like object from Supabase rows
    const rowsBySection: Record<string, any> = {};
    for (const row of data) {
      rowsBySection[row.section_key] = row;
    }

    return {
      ...homePage,
      eyebrow: {
        hi: rowsBySection.hero?.title_hi ?? homePage.eyebrow.hi,
        en: rowsBySection.hero?.title_en ?? homePage.eyebrow.en,
      },
      title: {
        hi: rowsBySection.hero?.title_hi ?? homePage.title.hi,
        en: rowsBySection.hero?.title_en ?? homePage.title.en,
      },
      subtitle: {
        hi: rowsBySection.hero?.subtitle_hi ?? homePage.subtitle.hi,
        en: rowsBySection.hero?.subtitle_en ?? homePage.subtitle.en,
      },
      primaryCta: {
        hi: rowsBySection.hero?.cta_label_hi ?? homePage.primaryCta.hi,
        en: rowsBySection.hero?.cta_label_en ?? homePage.primaryCta.en,
      },
      secondaryCta: {
        hi: rowsBySection.services?.cta_label_hi ?? homePage.secondaryCta.hi,
        en: rowsBySection.services?.cta_label_en ?? homePage.secondaryCta.en,
      },
      tertiaryCta: {
        hi: rowsBySection.contact?.cta_label_hi ?? homePage.tertiaryCta.hi,
        en: rowsBySection.contact?.cta_label_en ?? homePage.tertiaryCta.en,
      },
    };
  } catch {
    return homePage;
  }
}

/**
 * Fetch events from Supabase, falling back to static content.
 */
export async function getEvents(lang: Lang) {
  if (!isSupabaseConfigured) {
    return events;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) return events;

  try {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("published", true)
      .order("date_iso", { ascending: true, nullsFirst: false });

    if (error || !data) return events;

    return data.map((event: any) => ({
      slug: event.slug,
      title: {
        hi: event.title_hi,
        en: event.title_en,
      },
      summary: {
        hi: event.summary_hi,
        en: event.summary_en,
      },
      description: {
        hi: Array.isArray(event.description_hi)
          ? event.description_hi
          : [event.description_hi],
        en: Array.isArray(event.description_en)
          ? event.description_en
          : [event.description_en],
      },
      dateISO: event.date_iso,
      dateNote: {
        hi: event.date_note_hi,
        en: event.date_note_en,
      },
      location: {
        hi: event.location_hi,
        en: event.location_en,
      },
      image: event.image || undefined,
      imageAlt: undefined,
      status: event.status || "upcoming",
      featured: event.featured ?? false,
    }));
  } catch {
    return events;
  }
}

/**
 * Fetch news from Supabase, falling back to static content.
 */
export async function getNews(lang: Lang) {
  if (!isSupabaseConfigured) {
    return news;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) return news;

  try {
    const { data, error } = await supabase
      .from("news")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false, nullsFirst: false });

    if (error || !data) return news;

    return data.map((item: any) => ({
      slug: item.slug,
      title: {
        hi: item.title_hi,
        en: item.title_en,
      },
      excerpt: {
        hi: item.excerpt_hi,
        en: item.excerpt_en,
      },
      body: {
        hi: Array.isArray(item.body_hi) ? item.body_hi : [item.body_hi],
        en: Array.isArray(item.body_en) ? item.body_en : [item.body_en],
      },
      publishedAt: item.published_at,
      category: {
        hi: item.category_hi,
        en: item.category_en,
      },
      image: item.image || undefined,
      imageAlt: undefined,
      featured: item.featured ?? false,
    }));
  } catch {
    return news;
  }
}

/**
 * Fetch gallery items from Supabase, falling back to static content.
 */
export async function getGalleryItems(lang: Lang) {
  if (!isSupabaseConfigured) {
    return galleryItems;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) return galleryItems;

  try {
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return galleryItems;

    return data.map((item: any) => ({
      id: item.id,
      category: item.category as any,
      src: item.src,
      width: item.width,
      height: item.height,
      alt: {
        hi: item.alt_hi,
        en: item.alt_en,
      },
      caption: {
        hi: item.caption_hi,
        en: item.caption_en,
      },
    }));
  } catch {
    return galleryItems;
  }
}

/**
 * Fetch temples from Supabase, falling back to static content.
 */
export async function getTemples(lang: Lang) {
  if (!isSupabaseConfigured) {
    return temples;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) return temples;

  try {
    const { data, error } = await supabase
      .from("temples")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return temples;

    return data.map((temple: any) => ({
      slug: temple.slug,
      name: {
        hi: temple.name_hi,
        en: temple.name_en,
      },
      englishName: temple.name_en,
      category: {
        hi: temple.category_hi,
        en: temple.category_en,
      },
      description: {
        hi: temple.description_hi ?? "",
        en: temple.description_en ?? "",
      },
      details: temple.darshan_hi || temple.aarti_hi || temple.darshan_en || temple.aarti_en
        ? {
            darshan: {
              hi: temple.darshan_hi ?? "",
              en: temple.darshan_en ?? "",
            },
            aarti: {
              hi: temple.aarti_hi ?? "",
              en: temple.aarti_en ?? "",
            },
          }
        : undefined,
      image: temple.image || undefined,
      imageAlt: {
        hi: temple.image_alt_hi ?? "",
        en: temple.image_alt_en ?? "",
      },
      imageCaption: {
        hi: temple.name_hi,
        en: temple.name_en,
      },
      isMain: temple.is_main ?? false,
    }));
  } catch {
    return temples;
  }
}

/**
 * Fetch Mahant profile from Supabase, falling back to static content.
 */
export async function getMahantProfile(slug: string, lang: Lang) {
  if (!isSupabaseConfigured) {
    const mahant = slug === "mahant-ji" ? mahantPage : spiritualHeadPage;
    return mahant;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) {
    const mahant = slug === "mahant-ji" ? mahantPage : spiritualHeadPage;
    return mahant;
  }

  try {
    const { data, error } = await supabase
      .from("mahant_profiles")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .single();

    if (error || !data) {
      const mahant = slug === "mahant-ji" ? mahantPage : spiritualHeadPage;
      return mahant;
    }

    return {
      eyebrow: {
        hi: "आध्यात्मिक परंपरा",
        en: "Spiritual tradition",
      },
      title: {
        hi: data.title_hi,
        en: data.title_en,
      },
      subtitle: {
        hi: data.subtitle_hi,
        en: data.subtitle_en,
      },
      portraitAlt: {
        hi: data.image_alt_hi,
        en: data.image_alt_en,
      },
      portraitCaption: {
        hi: data.title_hi,
        en: data.title_en,
      },
      intro: {
        hi: Array.isArray(data.body_hi) ? data.body_hi : [data.body_hi],
        en: Array.isArray(data.body_en) ? data.body_en : [data.body_en],
      },
      sections: [],
      mediaTitle: {
        hi: "उपलब्ध छायाचित्र",
        en: "Available photographs",
      },
      archiveTitle: {
        hi: "उपलब्ध पुरालेख",
        en: "Available archive",
      },
      archiveCaption: {
        hi: "आश्रम परंपरा को दर्शाता उपलब्ध पुरालेख निमंत्रण",
        en: "An available archival invitation reflecting the Ashram tradition",
      },
      videoNote: {
        hi: "उनसे जुड़े आधिकारिक वीडियो उपलब्ध होने पर यहाँ जोड़े जाएँगे।",
        en: "Official videos connected with him will be added here when available.",
      },
      currentHead: {
        title: { hi: "वर्तमान आध्यात्मिक नेतृत्व", en: "Current spiritual leadership" },
        text: { hi: "", en: "" },
        cta: { hi: "प्रोफ़ाइल देखें", en: "View profile" },
      },
      servicesTitle: { hi: "आश्रम सेवाएँ", en: "Ashram services" },
      servicesText: { hi: "", en: "" },
      cta: { hi: "प्रोफ़ाइल देखें", en: "View profile" },
      predecessorTitle: { hi: "", en: "" },
      predecessorText: { hi: "", en: "" },
    };
  } catch {
    const mahant = slug === "mahant-ji" ? mahantPage : spiritualHeadPage;
    return mahant;
  }
}

/**
 * Fetch About page content from Supabase, falling back to static content.
 */
export async function getAboutPage(lang: Lang) {
  if (!isSupabaseConfigured) {
    return aboutPage;
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) return aboutPage;

  try {
    const { data, error } = await supabase
      .from("about_content")
      .select("*")
      .eq("published", true);

    if (error || !data || data.length === 0) return aboutPage;

    const rowsBySection: Record<string, any> = {};
    for (const row of data) {
      rowsBySection[row.section_key] = row;
    }

    return {
      ...aboutPage,
      intro: {
        eyebrow: rowsBySection.intro?.eyebrow_hi ?? aboutPage.intro.eyebrow.hi,
        title: {
          hi: rowsBySection.intro?.title_hi ?? aboutPage.intro.title.hi,
          en: rowsBySection.intro?.title_en ?? aboutPage.intro.title.en,
        },
        paragraphs: {
          hi: rowsBySection.intro?.body_hi ?? aboutPage.intro.paragraphs.hi,
          en: rowsBySection.intro?.body_en ?? aboutPage.intro.paragraphs.en,
        },
        link: (aboutPage.intro as any).link,
        imageCaption: (aboutPage.intro as any).imageCaption,
      } as any,
      mission: {
        title: {
          hi: rowsBySection.mission?.title_hi ?? aboutPage.mission.title.hi,
          en: rowsBySection.mission?.title_en ?? aboutPage.mission.title.en,
        },
        text: {
          hi: rowsBySection.mission?.body_hi ?? aboutPage.mission.text.hi,
          en: rowsBySection.mission?.body_en ?? aboutPage.mission.text.en,
        },
      },
      vision: {
        title: {
          hi: rowsBySection.vision?.title_hi ?? aboutPage.vision.title.hi,
          en: rowsBySection.vision?.title_en ?? aboutPage.vision.title.en,
        },
        text: {
          hi: rowsBySection.vision?.body_hi ?? aboutPage.vision.text.hi,
          en: rowsBySection.vision?.body_en ?? aboutPage.vision.text.en,
        },
      },
      significance: {
        eyebrow: {
          hi: rowsBySection.significance?.eyebrow_hi ?? aboutPage.significance.eyebrow.hi,
          en: rowsBySection.significance?.eyebrow_en ?? aboutPage.significance.eyebrow.en,
        },
        title: {
          hi: rowsBySection.significance?.title_hi ?? aboutPage.significance.title.hi,
          en: rowsBySection.significance?.title_en ?? aboutPage.significance.title.en,
        },
        paragraphs: {
          hi: rowsBySection.significance?.body_hi ?? aboutPage.significance.paragraphs.hi,
          en: rowsBySection.significance?.body_en ?? aboutPage.significance.paragraphs.en,
        },
      },
    };
  } catch {
    return aboutPage;
  }
}

/**
 * Fetch donations from Supabase, falling back to static content.
 */
export async function getDonations(lang: Lang) {
  if (!isSupabaseConfigured) {
    return donatePage.purposes[lang].map((p, i) => ({
      slug: `donation-${i}`,
      title: p,
      description: "",
      ctaLabel: lang === "hi" ? "संपर्क करें" : "Contact us",
      ctaHref: "/contact",
      published: true,
    }));
  }

  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return donatePage.purposes[lang].map((p, i) => ({
      slug: `donation-${i}`,
      title: p,
      description: "",
      ctaLabel: lang === "hi" ? "संपर्क करें" : "Contact us",
      ctaHref: "/contact",
      published: true,
    }));
  }

  try {
    const { data, error } = await supabase
      .from("donations")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return donatePage.purposes[lang].map((p, i) => ({
        slug: `donation-${i}`,
        title: p,
        description: "",
        ctaLabel: lang === "hi" ? "संपर्क करें" : "Contact us",
        ctaHref: "/contact",
        published: true,
      }));
    }

    return data.map((item: any) => ({
      slug: item.slug,
      title: {
        hi: item.title_hi,
        en: item.title_en,
      },
      category: {
        hi: item.category_hi,
        en: item.category_en,
      },
      description: {
        hi: Array.isArray(item.description_hi)
          ? item.description_hi
          : [item.description_hi],
        en: Array.isArray(item.description_en)
          ? item.description_en
          : [item.description_en],
      },
      ctaLabel: {
        hi: item.cta_label_hi,
        en: item.cta_label_en,
      },
      ctaHref: item.cta_href_hi || item.cta_href_en || "/contact",
      image: item.image || undefined,
      published: item.published ?? false,
    }));
  } catch {
    return donatePage.purposes[lang].map((p, i) => ({
      slug: `donation-${i}`,
      title: p,
      description: "",
      ctaLabel: lang === "hi" ? "संपर्क करें" : "Contact us",
      ctaHref: "/contact",
      published: true,
    }));
  }
}

import type { MetadataRoute } from "next";
import { getEvents, getNews, getTemples } from "@/lib/content-fetch";
import { services } from "@/content/services";
import { siteUrl } from "@/lib/site";

export const revalidate = 60;

const staticPaths = [
  "/",
  "/about",
  "/mahant-ji",
  "/spiritual-head",
  "/services",
  "/events",
  "/gallery",
  "/temples",
  "/news",
  "/donate",
  "/contact",
  "/privacy",
];

function entry(path: string, priority: number): MetadataRoute.Sitemap[number] {
  const clean = path === "/" ? "" : path;
  return {
    url: `${siteUrl}/hi${clean}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority,
    alternates: {
      languages: {
        hi: `${siteUrl}/hi${clean}`,
        en: `${siteUrl}/en${clean}`,
        "x-default": `${siteUrl}/hi${clean}`,
      },
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, news, temples] = await Promise.all([
    getEvents("hi"),
    getNews("hi"),
    getTemples("hi"),
  ]);

  const pages: MetadataRoute.Sitemap = staticPaths.map((path) =>
    entry(path, path === "/" ? 1 : 0.8),
  );

  const servicePages: MetadataRoute.Sitemap = services.map((service) =>
    entry(`/services/${service.slug}`, 0.7),
  );

  const eventPages: MetadataRoute.Sitemap = events.map((event) =>
    entry(`/events/${event.slug}`, 0.6),
  );

  const newsPages: MetadataRoute.Sitemap = news.map((item) =>
    entry(`/news/${item.slug}`, 0.6),
  );

  const templePages: MetadataRoute.Sitemap = temples.map((temple) =>
    entry(`/temples/${temple.slug}`, 0.7),
  );

  return [...pages, ...servicePages, ...templePages, ...eventPages, ...newsPages];
}

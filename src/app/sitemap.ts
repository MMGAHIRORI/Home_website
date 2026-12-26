import type { MetadataRoute } from "next";
import { getEvents, getMahantProfiles, getNews, getTemples } from "@/lib/content-fetch";
import { services } from "@/content/services";
import { mahantProfilePath, siteUrl } from "@/lib/site";

export const revalidate = 60;

const staticPaths = [
  "/",
  "/daily-darshan",
  "/seva",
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

function entriesForPath(path: string, priority: number): MetadataRoute.Sitemap {
  const clean = path === "/" ? "" : path;
  const languages = {
    hi: `${siteUrl}/hi${clean}`,
    en: `${siteUrl}/en${clean}`,
    "x-default": `${siteUrl}/hi${clean}`,
  };
  const changeFrequency = path === "/daily-darshan" ? ("daily" as const) : path === "/" ? ("weekly" as const) : ("monthly" as const);

  return [
    {
      url: `${siteUrl}/hi${clean}`,
      changeFrequency,
      priority,
      alternates: { languages },
    },
    {
      url: `${siteUrl}/en${clean}`,
      changeFrequency,
      priority,
      alternates: { languages },
    },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, news, temples, mahantProfiles] = await Promise.all([
    getEvents("hi"),
    getNews("hi"),
    getTemples("hi"),
    getMahantProfiles(),
  ]);

  const pages = staticPaths.flatMap((path) =>
    entriesForPath(path, path === "/" ? 1 : 0.8),
  );

  const servicePages = services.flatMap((service) =>
    entriesForPath(`/services/${service.slug}`, 0.7),
  );

  const eventPages = events.flatMap((event) =>
    entriesForPath(`/events/${event.slug}`, 0.6),
  );

  const newsPages = news.flatMap((item) =>
    entriesForPath(`/news/${item.slug}`, 0.6),
  );

  const templePages = temples.flatMap((temple) =>
    entriesForPath(`/temples/${temple.slug}`, 0.7),
  );

  const customMahantPages = mahantProfiles
    .filter((p) => p.slug !== "mahant-ji" && p.slug !== "spiritual-head")
    .flatMap((p) => entriesForPath(mahantProfilePath(p.slug), 0.7));

  return [
    ...pages,
    ...customMahantPages,
    ...servicePages,
    ...templePages,
    ...eventPages,
    ...newsPages,
  ];
}

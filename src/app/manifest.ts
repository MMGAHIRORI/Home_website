import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Maharshi Mangal Giri Ashram",
    short_name: "Mangal Giri Ashram",
    description:
      "Official digital home of Maharshi Mangal Giri Ashram, Ahirori, Hardoi, Uttar Pradesh.",
    id: "/",
    scope: "/",
    shortcuts: [{name:"आज के दर्शन",url:"/hi/daily-darshan"},{name:"कार्यक्रम",url:"/hi/events"}],
    start_url: "/hi",
    display: "standalone",
    background_color: "#FFF8EA",
    theme_color: "#702B2B",
    lang: "hi",
    icons: [
      {
        src: "/brand/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

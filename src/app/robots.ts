import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Only the JSON API is blocked. Personal pages (history, settings, results) carry a noindex tag instead:
      // a robots.txt block would stop Google from reading that tag and the bare URLs could still get listed.
      disallow: ["/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

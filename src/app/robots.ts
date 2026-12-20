import type { MetadataRoute } from "next";
import { SEO_SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Staff area, APIs, one-click unsubscribe links and the design variants are not for search.
        disallow: ["/control-room", "/api/", "/unsubscribe", "/one", "/two", "/three", "/four"],
      },
    ],
    sitemap: `${SEO_SITE_URL}/sitemap.xml`,
    host: SEO_SITE_URL,
  };
}

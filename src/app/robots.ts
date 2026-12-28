import type { MetadataRoute } from "next";
import { SEO_SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Staff area, APIs, one-click unsubscribe links are not for search.
        disallow: ["/control-room", "/api/", "/unsubscribe"],
      },
    ],
    sitemap: `${SEO_SITE_URL}/sitemap.xml`,
    host: SEO_SITE_URL,
  };
}

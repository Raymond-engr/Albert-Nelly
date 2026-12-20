import type { MetadataRoute } from "next";
import { SEO_SITE_URL } from "@/lib/seo";

// Only pages that should appear in search. Variants and the control room are left out on purpose.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SEO_SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SEO_SITE_URL}/privacy-policy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SEO_SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

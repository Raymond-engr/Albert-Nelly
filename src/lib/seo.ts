import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Canonical production origin. Fixed on purpose (not SITE_URL, which is "localhost" in dev),
 * so previews and local builds never emit a wrong canonical URL.
 */
export const SEO_SITE_URL = "https://albertnellydigital.com";

export const SEO_BRAND = "Albert Nelly Digital Services";

/** Marks a value that still has to be filled in. Anything containing it is left out of the page. */
export const PLACEHOLDER = "REPLACE_ME";
export const isReal = (v: string | undefined | null): v is string => !!v && !v.includes(PLACEHOLDER);

/**
 * TODO(placeholders): replace every REPLACE_ME below, then deploy. Until then these fields are
 * left out of the structured data, so nothing broken is published.
 */
export const orgProfile = {
  // Public profile URLs, e.g. "https://www.instagram.com/yourhandle".
  sameAs: [
    `https://www.instagram.com/${PLACEHOLDER}`,
    `https://www.linkedin.com/company/${PLACEHOLDER}`,
    `https://x.com/${PLACEHOLDER}`,
    `https://www.facebook.com/${PLACEHOLDER}`,
  ],
  // Business address. The country is already set to Nigeria.
  streetAddress: PLACEHOLDER,
  addressLocality: PLACEHOLDER, // city, e.g. "Benin City"
  addressRegion: PLACEHOLDER, // state
  // File in /public (e.g. "/logo.png"). Left out of the data until the file exists.
  logoFile: "/logo.png",
  // 1200 x 630 image in /public. A placeholder ships with this patch; replace it with the real one.
  ogImageFile: "/og-image.png",
} as const;

/** Returns the public URL only when the file really exists in /public (build/server time). */
export function publicFileUrl(file: string): string | null {
  return existsSync(join(process.cwd(), "public", file)) ? `${SEO_SITE_URL}${file}` : null;
}

export const seo = {
  title: `${SEO_BRAND}: Web Design & Apps in Nigeria`,
  description:
    "Websites, mobile apps, brand design, school websites, paintings and photo shoots. Albert Nelly Digital Services builds in Nigeria for clients worldwide.",
  keywords: [
    "web design Nigeria",
    "web development Nigeria",
    "mobile app development Nigeria",
    "UI/UX design",
    "graphic design and branding",
    "school website Nigeria",
    "school management website",
    "custom paintings Nigeria",
    "photography shoot Nigeria",
    "digital agency Nigeria",
    SEO_BRAND,
  ],
} as const;

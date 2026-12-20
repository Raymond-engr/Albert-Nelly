import type { Metadata } from "next";
import { Showroom } from "@/components/showroom/Showroom";
import { mainSectionOrder, mainSlots } from "@/components/showroom/slots";
import { site } from "@/data/site";
import { getSiteContent } from "@/lib/site-content";
import { SEO_BRAND, SEO_SITE_URL, isReal, orgProfile, publicFileUrl, seo } from "@/lib/seo";

export const revalidate = 300;

// SEO for the root page only. Variants (/one to /four) set their own metadata and are noindex.
const ogImage = { url: orgProfile.ogImageFile, width: 1200, height: 630, alt: `${SEO_BRAND}: ideas, designed and built` };

export const metadata: Metadata = {
  metadataBase: new URL(SEO_SITE_URL),
  title: { absolute: seo.title },
  description: seo.description,
  keywords: [...seo.keywords],
  applicationName: SEO_BRAND,
  authors: [{ name: SEO_BRAND, url: SEO_SITE_URL }],
  creator: SEO_BRAND,
  publisher: SEO_BRAND,
  alternates: {
    canonical: "/",
    // One English page for Nigeria and everyone else.
    languages: { "en-NG": "/", "x-default": "/" },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
    siteName: SEO_BRAND,
    title: seo.title,
    description: seo.description,
    url: "/",
    locale: "en_NG",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
    images: [ogImage.url],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export default async function Home() {
  const content = await getSiteContent();
  const logo = publicFileUrl(orgProfile.logoFile);
  const sameAs = orgProfile.sameAs.filter(isReal);
  const address = {
    "@type": "PostalAddress",
    addressCountry: "NG",
    ...(isReal(orgProfile.streetAddress) && { streetAddress: orgProfile.streetAddress }),
    ...(isReal(orgProfile.addressLocality) && { addressLocality: orgProfile.addressLocality }),
    ...(isReal(orgProfile.addressRegion) && { addressRegion: orgProfile.addressRegion }),
  };

  // Structured data. Services come from the same content the page shows, so the two never disagree.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": `${SEO_SITE_URL}/#organization`,
        name: SEO_BRAND,
        alternateName: site.name,
        url: SEO_SITE_URL,
        description: seo.description,
        ...(logo && { logo, image: logo }),
        email: site.email,
        telephone: site.whatsappDisplay,
        address,
        areaServed: [{ "@type": "Country", name: "Nigeria" }, "Worldwide"],
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer service",
            url: `https://wa.me/${content.whatsappNumber}`,
            email: site.email,
            telephone: site.whatsappDisplay,
            availableLanguage: "English",
          },
        ],
        ...(sameAs.length > 0 && { sameAs }),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${SEO_BRAND} services`,
          itemListElement: content.services.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title, description: s.description, provider: { "@id": `${SEO_SITE_URL}/#organization` } },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SEO_SITE_URL}/#website`,
        url: SEO_SITE_URL,
        name: SEO_BRAND,
        inLanguage: "en-NG",
        publisher: { "@id": `${SEO_SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so no value can close the tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Showroom slots={mainSlots} content={content} sectionOrder={mainSectionOrder} />
    </>
  );
}

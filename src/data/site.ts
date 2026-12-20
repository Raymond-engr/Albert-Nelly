const rawDigits = (process.env.NEXT_PUBLIC_WA_NUMBER ?? "").replace(/\D/g, "");
const digits = rawDigits && !/^2340+$/.test(rawDigits) ? rawDigits : "2347047606673";

export const site = {
  name: "Albert Nelly",
  whatsappNumber: digits,
  whatsappDisplay: `+${digits}`,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "dev.albertnelly@gmail.com",
  social: process.env.NEXT_PUBLIC_SOCIAL_HANDLE ?? "albertnelly_digital_service", // shown by the variants; no "@"
  // Public profiles. Handles are shown without "@". Add or remove a profile here and the footer, the contact block and the search data follow.
  socials: [
    { id: "instagram", label: "Instagram", handle: "albertnelly_digital_service", url: "https://www.instagram.com/albertnelly_digital_service" },
    { id: "facebook", label: "Facebook", handle: "Albert Nelly Digital Services", url: "https://www.facebook.com/share/1BsLVejf7o/" },
    { id: "tiktok", label: "TikTok", handle: "albertnelly.digit", url: "https://www.tiktok.com/@albertnelly.digit" },
  ],
  nav: [
    { href: "#services", label: "Services" },
    { href: "#schools", label: "Schools" },
    { href: "#work", label: "Work" },
    { href: "#referral", label: "Referral" },
    { href: "#partners", label: "Partners" },
  ],
  // Main page only: same links in the order the sections appear (Work comes before Schools). Variants keep `nav`.
  mainNav: [
    { href: "#services", label: "Services" },
    { href: "#work", label: "Work" },
    { href: "#schools", label: "Schools" },
    { href: "#referral", label: "Referral" },
    { href: "#partners", label: "Partners" },
  ],
} as const;

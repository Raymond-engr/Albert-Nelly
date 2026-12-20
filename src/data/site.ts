const rawDigits = (process.env.NEXT_PUBLIC_WA_NUMBER ?? "").replace(/\D/g, "");
const digits = rawDigits && !/^2340+$/.test(rawDigits) ? rawDigits : "2348149673898";

export const site = {
  name: "Albert Nelly",
  whatsappNumber: digits,
  whatsappDisplay: `+${digits}`,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@albertnellydigital.com",
  social: process.env.NEXT_PUBLIC_SOCIAL_HANDLE ?? "@albertnelly",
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

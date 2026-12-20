import type { WorkItem } from "@/types/content";

// Optional fields for variant two: frame, screens, prototype (Design); url, shot, mobile (Development).
// Items with an imagePath show that picture instead of the device frame.
export const work: WorkItem[] = [
  {
    category: "Design",
    title: "GlowupGirl Branded Packaging",
    challenge: "Custom retail bags needed to make every hair order feel gift-ready and memorable.",
    result: "Print-ready packaging rolled out across bulk customer fulfillment.",
    imagePath: "work/glowupgirl-packaging-4x3.jpg",
  },
  {
    category: "Design",
    title: "Anny's Spicy Promo Collateral",
    challenge: "Catering brand needed portable event pieces that double as a menu card.",
    result: "Branded hand fans printed with menu details and scannable QR contact.",
    imagePath: "work/annys-spicy-print-4x3.jpg",
  },
  {
    category: "Design",
    title: "Ujas-Visuals Studio Portraits",
    challenge: "Clean, high-clarity portrait photography for personal and commercial branding.",
    result: "Bright studio session delivered with partner studio Ujas-Visuals.",
    imagePath: "work/ujas-studio-portrait-4x3.jpg",
  },
  {
    category: "Development",
    title: "Wallecta Mobile Dashboard",
    challenge: "Users needed a single home screen for wallet balance, KYC progress, and daily bill payments.",
    result: "Live balance hub with quick funding, withdrawals, and 8 core services.",
    imagePath: "work/wallecta-dashboard-4x3.jpg",
  },
  {
    category: "Development",
    title: "Wallecta Gift Card Store",
    challenge: "Gift card buyers needed multi-region pricing, live NGN rates, and instant denomination selection.",
    result: "Responsive web storefront supporting buy/sell flows across global brands.",
    imagePath: "work/wallecta-giftcards-4x3.jpg",
  },
  {
    category: "Development",
    title: "Albert Nelly Agency Showroom",
    challenge: "Agency needed a fast, themeable landing page wired to a live CMS and lead pipeline.",
    result: "Modular Next.js showcase with dark emerald design system and WhatsApp intake.",
    imagePath: "work/albert-nelly-showroom-4x3.jpg",
  },
];

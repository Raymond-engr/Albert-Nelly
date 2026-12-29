import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Sora } from "next/font/google";
import { themeSetting } from "@/lib/theme";
import "./globals.css";

const sora = Sora({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-sora", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });

const siteUrl = process.env.SITE_URL || "https://albertnelly.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Albert Nelly: Ideas, designed and built",
  description: "Albert Nelly designs and builds websites, apps, brands and art for founders, businesses and schools.",
  openGraph: {
    type: "website",
    siteName: "Albert Nelly",
    title: "Albert Nelly: Ideas, designed and built",
    description: "Albert Nelly designs and builds websites, apps, brands and art for founders, businesses and schools.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Albert Nelly: Ideas, designed and built",
    description: "Albert Nelly designs and builds websites, apps, brands and art for founders, businesses and schools.",
  },
};

// Browser bar colour per theme (the brand constants Forest Night and white).
const bar = { dark: "#06281e", light: "#ffffff" };

// Phones narrower than 360px get the 360px layout, uniformly scaled down by the browser. Upright tablets (700 to 860px)
// get the 640px layout, scaled up. Every other screen keeps its own width. Desktop browsers ignore this tag.
const FIT_SCREEN = `(function(){function f(){var w=screen.width,v=w<360?360:w>=700&&w<=860&&matchMedia('(orientation: portrait)').matches?640:0;var c=v?'width='+v+', viewport-fit=cover':'width=device-width, initial-scale=1, viewport-fit=cover';document.querySelectorAll('meta[name="viewport"]').forEach(function(m){if(m.getAttribute('content')!==c)m.setAttribute('content',c)})}f();new MutationObserver(f).observe(document.head,{childList:true,subtree:true,attributes:true,attributeFilter:['content']});addEventListener('orientationchange',function(){setTimeout(f,200)})})();`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor:
    themeSetting === "dynamic"
      ? [{ media: "(prefers-color-scheme: light)", color: bar.light }, { media: "(prefers-color-scheme: dark)", color: bar.dark }]
      : bar[themeSetting],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme={themeSetting === "dynamic" ? undefined : themeSetting} className={`${sora.variable} ${inter.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: FIT_SCREEN }} />{children}</body>
    </html>
  );
}

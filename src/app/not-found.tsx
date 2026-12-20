import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { ShowroomProviders } from "@/components/showroom/Providers";
import RegistrationPanel from "@/components/showroom/RegistrationPanel";
import { OpenButton } from "@/components/shared/OpenButton";
import { buttonClass } from "@/components/ui/Button";
import { copy } from "@/data/copy";
import { site } from "@/data/site";
import { SEO_BRAND } from "@/lib/seo";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: { absolute: `Page not found | ${SEO_BRAND}` },
  description: "This page doesn’t exist or has moved. Go back to the Albert Nelly Digital Services home page or start a conversation with the team.",
  robots: { index: false, follow: true },
};

const c = copy.notFound;

/** One global 404 for every route. Same tokens, fonts and buttons as the Showroom. */
export default function NotFound() {
  return (
    <ShowroomProviders>
      <main data-inert-on-modal className="grid min-h-[100dvh] place-items-center bg-paper px-6 py-16 text-ink">
        <div className="wrap flex flex-col items-center text-center">
          <Link href="/" aria-label={`${site.name} Digital Services, home`} className="mb-12 block">
            <Logo aria-hidden="true" role="presentation" aria-label={undefined} className="h-8" />
          </Link>

          <p aria-hidden="true" className="font-display text-[clamp(96px,22vw,200px)] leading-none font-bold tracking-tighter text-ink">
            {c.code}
          </p>
          {/* The Albert Green brushstroke, as on the home page. Decorative only. */}
          <svg aria-hidden="true" viewBox="0 0 320 24" preserveAspectRatio="none" className="-mt-2 mb-8 h-4 w-[min(320px,70vw)]">
            <path d="M4 15 C 60 4, 120 20, 180 11 S 280 6, 316 13" fill="none" stroke="var(--g)" strokeWidth="9" strokeLinecap="round" />
          </svg>

          <h1 className="mb-4 text-[clamp(30px,5vw,48px)]">{c.title}</h1>
          <p className="mb-10 text-ink/75">{c.lead}</p>

          <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row">
            <Link href="/" className={buttonClass("brand")}>
              {c.home}
            </Link>
            <a
              href={waLink(c.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("outline")}
            >
              {c.whatsapp}
            </a>
            <OpenButton variant="sun">{c.talk}</OpenButton>
          </div>
        </div>
      </main>
      <RegistrationPanel />
    </ShowroomProviders>
  );
}

import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer data-inert-on-modal className="relative z-[1] border-t border-line bg-paper pb-24 pt-10">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 text-sm">
        <Link href="/" aria-label={`${site.name} Digital Services, home`}><Logo aria-hidden="true" role="presentation" aria-label={undefined} className="h-7" /></Link>
        <SocialLinks />
        <nav aria-label="Legal" className="flex gap-6">
          <Link href="/privacy-policy" className="text-ink/80 transition-colors duration-200 hover:text-deep">Privacy</Link>
          <Link href="/terms" className="text-ink/80 transition-colors duration-200 hover:text-deep">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}

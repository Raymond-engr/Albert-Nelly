import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { site } from "@/data/site";

export default function NotFound() {
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-paper px-6 py-16 text-center text-ink">
      <div className="max-w-md">
        <p className="mb-2 font-display text-sm font-semibold tracking-wider text-deep uppercase">404</p>
        <h1 className="mb-3 text-4xl font-bold">Page not found.</h1>
        <p className="mb-8 text-ink/75">
          That link doesn’t exist or may have moved. Head back to {site.name} to keep exploring.
        </p>
        <Link href="/" className={buttonClass("brand")}>
          Back to home
        </Link>
      </div>
    </main>
  );
}

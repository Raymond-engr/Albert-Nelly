import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Privacy Policy — ${site.name}`,
  description: `How ${site.name} collects, uses, and protects your contact information.`,
};

export default function PrivacyPage() {
  return (
    <main className="min-h-[100dvh] bg-paper py-16 text-ink">
      <div className="wrap max-w-2xl">
        <Link href="/" className="mb-8 inline-block text-sm font-semibold text-deep hover:underline">
          ← Back to {site.name}
        </Link>
        <h1 className="mb-4 text-3xl font-bold sm:text-4xl">Privacy Policy</h1>
        <p className="note mb-8">Last updated December 2026</p>

        <section className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Information we collect</h2>
          <p>
            When you fill out a form on our website, we collect only the details you choose to share—such as your name, email address, WhatsApp number, business or project details, and an optional birthday if you opt in to birthday perks.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">How we use your information</h2>
          <p>
            We use your details to reply to enquiries, coordinate projects or partner applications, manage referrals, and send occasional updates or birthday notes if you consented to hear from us. We never sell your personal information.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Unsubscribing and data requests</h2>
          <p>
            Every marketing or birthday email includes a one-click unsubscribe link. To update or delete your contact record, email{" "}
            <a href={`mailto:${site.email}`} className="underline">{site.email}</a>.
          </p>
        </section>
      </div>
    </main>
  );
}

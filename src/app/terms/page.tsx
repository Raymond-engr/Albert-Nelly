import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Terms of Service — ${site.name}`,
  description: `Terms governing enquiries, projects, referrals, and use of the ${site.name} website.`,
};

export default function TermsPage() {
  return (
    <main className="min-h-[100dvh] bg-paper py-16 text-ink">
      <div className="wrap max-w-2xl">
        <Link href="/" className="mb-8 inline-block text-sm font-semibold text-deep hover:underline">
          ← Back to {site.name}
        </Link>
        <h1 className="mb-4 text-3xl font-bold sm:text-4xl">Terms of Service</h1>
        <p className="note mb-8">Last updated December 2026</p>

        <section className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Pricing and project scope</h2>
          <p>
            Prices listed on our website are starting guides in naira. Final scope, timelines, running costs, and payment schedules are confirmed in writing for each project after consultation.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Referrals and partners</h2>
          <p>
            Referral commissions apply only after an introduced project is agreed and paid according to the terms confirmed on WhatsApp or in writing. Partner work featured on the site remains credited to its respective studio or creator.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Contact</h2>
          <p>
            Questions about these terms can be sent to{" "}
            <a href={`mailto:${site.email}`} className="underline">{site.email}</a>.
          </p>
        </section>
      </div>
    </main>
  );
}

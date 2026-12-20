import Link from "next/link";
import type { Metadata } from "next";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { isFilled, legal, privacyIntro, privacySections } from "@/data/legal";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: { absolute: `Privacy Policy | ${legal.businessName}` },
  description: `How ${legal.businessName} collects, uses, shares and protects your personal data, and the rights you have under the NDPA and GDPR.`,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-[100dvh] bg-paper py-16 text-ink">
      <div className="wrap max-w-2xl">
        <Link href="/" className="mb-8 inline-block text-sm font-semibold text-deep hover:underline">
          ← Back to {site.name}
        </Link>
        <h1 className="mb-4 !text-3xl sm:!text-5xl">Privacy Policy</h1>
        <p className="note mb-6">Last updated {legal.lastUpdated}</p>
        <p className="mb-10">{privacyIntro}</p>

        {privacySections.map((s) => (
          <section key={s.id} id={s.id} className="mb-8 scroll-mt-24">
            <h2 className="mb-3 !text-2xl">{s.title}</h2>
            {s.paragraphs?.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {s.list && (
              <ul className="mb-3 list-disc space-y-1.5 pl-6">
                {s.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
            {s.after?.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}

        <section id="contact" className="mb-8 scroll-mt-24">
          <h2 className="mb-3 !text-2xl">Contact us</h2>
          <p>For any privacy question or request, contact {legal.businessName}:</p>
          <ul className="space-y-1.5">
            <li>
              Email:{" "}
              {isFilled(legal.email) ? (
                <a href={`mailto:${legal.email}`} className="underline">
                  {legal.email}
                </a>
              ) : (
                legal.email
              )}
            </li>
            <li>Address: {legal.address}</li>
            <li>WhatsApp: {site.whatsappDisplay}</li>
          </ul>
          <SocialLinks variant="list" className="mt-3" />
        </section>
      </div>
    </main>
  );
}

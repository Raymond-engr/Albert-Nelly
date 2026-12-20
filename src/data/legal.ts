/**
 * Privacy policy content. Edit the text here, not in the page.
 * TODO(placeholder): fill in `address` below. A value in [square brackets] is shown as plain text on the
 * page (never as a link) until it is replaced. The contact email comes from src/data/site.ts.
 */
import { site } from "./site";

export const legal = {
  businessName: "Albert Nelly Digital Services",
  address: "[Registered business address to be added]",
  email: site.email,
  lastUpdated: "20 December 2026",
  regulator: { name: "Nigeria Data Protection Commission (NDPC)", url: "https://ndpc.gov.ng" },
} as const;

export const isFilled = (v: string) => !v.trim().startsWith("[");

export type LegalSection = { id: string; title: string; paragraphs?: string[]; list?: string[]; after?: string[] };

export const privacyIntro =
  "This policy explains what personal data Albert Nelly Digital Services collects when you use albertnellydigital.com, why we collect it, who we share it with and what control you have. It follows the Nigeria Data Protection Act 2023 (NDPA) and, for visitors in the European Economic Area and the United Kingdom, the GDPR.";

export const privacySections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    paragraphs: [
      "Albert Nelly Digital Services is a Nigerian digital agency. It designs and builds websites, mobile apps, brands and school websites, and arranges paintings and photo shoots with partner artists and photographers. We are the data controller for the information described here.",
    ],
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    paragraphs: ["We collect personal data in two ways. First, what you type into our registration form (“Let’s talk”, referral, partner and update sign-ups). You choose what to share. Depending on the option you pick, that can be:"],
    list: [
      "your name and email address",
      "your WhatsApp number (not asked if you only want updates)",
      "the service or school package you are interested in, and the button you used to reach us",
      "for partners: your business name and category",
      "your birthday, day and month only, and only if you choose to share it",
      "the referral code in the link you used, if someone referred you, so they can be credited",
      "your consent to be contacted, and when you gave it",
    ],
    after: [
      "Second, technical data that our hosting provider and servers handle automatically when you visit: your IP address, browser and device type, and the pages requested. We use your IP address briefly, in server memory, to limit form abuse. It is not saved on your contact record.",
      "We do not ask for payment card details, ID numbers or sensitive personal data on this website.",
    ],
  },
  {
    id: "why-we-use-it",
    title: "Why we use your data and on what basis",
    list: [
      "To reply to you, start a conversation on WhatsApp and send a welcome email after you register. Basis: your consent, and steps you ask us to take before a project agreement.",
      "To scope, quote and deliver projects, and to manage partners and referrals. Basis: performing or preparing a contract, and our legitimate interest in running the agency.",
      "To send you news, offers and other marketing about our services, and a birthday note if you shared your birthday. Basis: your consent, which you can withdraw at any time.",
      "To keep the website secure, prevent spam and fix errors. Basis: our legitimate interest in a safe, working service.",
      "To meet legal and tax obligations. Basis: legal obligation.",
    ],
    after: ["We do not sell your personal data, and we do not use it for automated decisions that significantly affect you."],
  },
  {
    id: "marketing",
    title: "Emails and marketing",
    paragraphs: [
      "If you register and agree to be contacted, we may email you about Albert Nelly Digital Services. Every marketing and birthday email has a one-click unsubscribe link. When you unsubscribe, we stop emailing you. We keep your address on a suppression list so we do not email you again by mistake.",
      "We use our email provider’s delivery reports to see whether an email was delivered, opened, clicked or bounced. We use this to keep our list accurate and to improve what we send. If an email bounces permanently or is marked as spam, we stop sending to that address.",
    ],
  },
  {
    id: "sharing",
    title: "Who we share it with",
    paragraphs: ["We share personal data only with service providers that help us run the website and the agency, under terms that protect it:"],
    list: [
      "Supabase: stores our database of contacts and our site files.",
      "Vercel: hosts the website and handles server logs.",
      "Resend: sends our emails and reports delivery events.",
      "Meta (WhatsApp): when you choose to message us on WhatsApp. That chat is then covered by WhatsApp’s own privacy policy. Nothing is sent until you press send in WhatsApp.",
      "An error-monitoring service, if we turn one on, to find and fix faults.",
    ],
    after: [
      "Our team can see the details you submit, as needed to answer you. We may also disclose data if the law requires it or to protect our rights. If our business is ever sold or merged, your data may transfer to the new owner under this policy.",
    ],
  },
  {
    id: "transfers",
    title: "Transfers outside Nigeria",
    paragraphs: [
      "Our providers may store or process data in other countries, such as the United States or Europe. When your data leaves Nigeria, we rely on providers that offer appropriate safeguards, such as standard contractual clauses, as the NDPA and GDPR require.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep it",
    paragraphs: [
      "We keep your contact record while you are a client, partner, referrer or subscriber, and for up to 3 years after our last interaction. After that we delete it or make it anonymous. If you ask us to delete your data sooner, we will, apart from a minimal record we need to honour your unsubscribe or to meet a legal duty. Records for completed projects, such as invoices, are kept for as long as tax and accounting law requires.",
    ],
  },
  {
    id: "security",
    title: "How we protect it",
    paragraphs: [
      "The website uses HTTPS. Access to contact records is limited to authorised team members who sign in with their own accounts. We validate and rate-limit form submissions to block abuse. No system is completely secure. If a breach puts your rights at risk, we will notify you and the regulator as the law requires.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and analytics",
    paragraphs: [
      "At the time of writing, the public website does not set cookies on visitors and does not use advertising or analytics trackers. Our fonts are served from our own domain. If we add analytics or cookies later, we will update this policy first and ask for your consent where the law requires it.",
    ],
  },
  {
    id: "your-rights",
    title: "Your rights",
    paragraphs: ["Under the NDPA, and the GDPR where it applies, you can:"],
    list: [
      "ask for a copy of the personal data we hold about you",
      "ask us to correct data that is wrong or incomplete",
      "ask us to delete your data, or to restrict how we use it",
      "object to our use of your data, including for marketing",
      "withdraw your consent at any time, without affecting what we did before",
      "ask for your data in a portable format",
    ],
    after: [
      "To use any of these rights, write to us using the contact details below. We will reply within 30 days. You can also complain to the Nigeria Data Protection Commission (ndpc.gov.ng) or, if you are in the EEA or UK, to your local data protection authority. We would appreciate the chance to put things right first.",
    ],
  },
  {
    id: "children",
    title: "Children",
    paragraphs: [
      "This website is for adults and businesses. We do not knowingly collect personal data from anyone under 18. If you believe a child has sent us their details, contact us and we will delete them.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    paragraphs: ["We may update this policy. The “last updated” date at the top shows the latest version. If a change is significant, we will say so on the website or by email."],
  },
];

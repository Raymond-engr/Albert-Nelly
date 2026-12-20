import * as React from "react";
import { Section, Text, Link } from "@react-email/components";
import { EmailLayout, emailStyles, getContactWhatsAppUrl } from "./EmailLayout";

export interface CampaignEmailProps {
  headline?: string;
  body?: string;
  ctaText?: string;
  ctaUrl?: string;
  unsubscribeUrl?: string;
}

export function CampaignEmail({
  headline = "Updates from Albert Nelly",
  body = "Your message content goes here.",
  ctaText = "Talk to us on WhatsApp",
  ctaUrl,
  unsubscribeUrl,
}: CampaignEmailProps) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <EmailLayout preview={headline} heading={headline} unsubscribeUrl={unsubscribeUrl}>
      {paragraphs.map((p, i) => (
        <Text key={i} style={emailStyles.paragraph}>
          {p}
        </Text>
      ))}

      <Section style={emailStyles.btnContainer}>
        <Link href={ctaUrl ?? getContactWhatsAppUrl()} style={emailStyles.primaryButton}>
          {ctaText}
        </Link>
      </Section>
    </EmailLayout>
  );
}

export default CampaignEmail;

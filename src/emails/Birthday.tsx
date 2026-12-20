import * as React from "react";
import { Section, Text, Link } from "@react-email/components";
import { EmailLayout, emailStyles, getContactWhatsAppUrl } from "./EmailLayout";

export interface BirthdayEmailProps {
  name?: string;
  discount?: number;
  unsubscribeUrl?: string;
}

const PARTNER_IDEAS = [
  { title: "Photographers", line: "Capture the day properly.", cta: "See photographers" },
  { title: "Birthday flyer designers", line: "A flyer worth sharing.", cta: "See flyers" },
  { title: "Portrait artists", line: "A painted keepsake.", cta: "See portraits" },
  { title: "Surprise event planners", line: "A surprise they will remember.", cta: "Plan a surprise" },
];

export function BirthdayEmail({
  name = "Friend",
  discount = 10,
  unsubscribeUrl,
}: BirthdayEmailProps) {
  const whatsappUrl = getContactWhatsAppUrl();

  return (
    <EmailLayout
      preview="Happy Birthday from Albert Nelly! A special perk inside"
      heading={`Happy birthday, ${name}!`}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={emailStyles.paragraph}>
        Wishing you a wonderful birthday from all of us at Albert Nelly. We hope the coming year brings you bold projects, growth, and joy.
      </Text>

      <Section style={voucherBox}>
        <Text style={voucherTitle}>{discount}% off your next project</Text>
        <Text style={voucherSubtitle}>Reply on WhatsApp to claim it.</Text>
      </Section>

      <Section style={partnerSection}>
        {PARTNER_IDEAS.map((idea) => (
          <div key={idea.title} style={partnerCard}>
            <Text style={partnerTitle}>{idea.title}</Text>
            <Text style={partnerLine}>{idea.line}</Text>
            <Link href={whatsappUrl} style={partnerCta}>
              {idea.cta}
            </Link>
          </div>
        ))}
      </Section>

      <Section style={emailStyles.btnContainer}>
        <Link href={whatsappUrl} style={emailStyles.primaryButton}>
          Talk to us on WhatsApp
        </Link>
      </Section>
    </EmailLayout>
  );
}

export default BirthdayEmail;

const voucherBox: React.CSSProperties = {
  margin: "20px 0",
  padding: "16px",
  borderRadius: "12px",
  border: "2px solid #12B76A",
  backgroundColor: "#E9F8F0",
};

const voucherTitle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: "bold",
  color: "#06281E",
  margin: "0 0 4px 0",
};

const voucherSubtitle: React.CSSProperties = {
  fontSize: "14px",
  color: "#42594E",
  margin: 0,
};

const partnerSection: React.CSSProperties = {
  margin: "20px 0",
};

const partnerCard: React.CSSProperties = {
  border: "1px solid #CFE0D6",
  borderRadius: "10px",
  padding: "14px",
  marginBottom: "12px",
};

const partnerTitle: React.CSSProperties = {
  fontWeight: "bold",
  fontSize: "15px",
  color: "#06281E",
  margin: "0 0 4px 0",
};

const partnerLine: React.CSSProperties = {
  fontSize: "13px",
  color: "#42594E",
  margin: "0 0 8px 0",
};

const partnerCta: React.CSSProperties = {
  display: "inline-block",
  borderRadius: "9999px",
  border: "1px solid #06281E",
  padding: "6px 14px",
  fontSize: "13px",
  fontWeight: "bold",
  color: "#06281E",
  textDecoration: "none",
};

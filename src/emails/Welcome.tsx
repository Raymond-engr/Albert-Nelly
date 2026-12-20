import * as React from "react";
import { Section, Text, Link } from "@react-email/components";
import { EmailLayout, emailStyles, getContactWhatsAppUrl } from "./EmailLayout";

export interface WelcomeEmailProps {
  name?: string;
  unsubscribeUrl?: string;
}

export function WelcomeEmail({
  name = "Friend",
  unsubscribeUrl,
}: WelcomeEmailProps) {
  return (
    <EmailLayout
      preview="Welcome to Albert Nelly — thank you for connecting"
      heading={`Welcome, ${name}.`}
      unsubscribeUrl={unsubscribeUrl}
    >
      <Text style={emailStyles.paragraph}>
        Thanks for connecting with us. We design and build websites, apps, brands, and digital art for founders, businesses, and schools.
      </Text>
      <Text style={emailStyles.paragraph}>
        We share honest project breakdowns, design experiments, and practical software engineering lessons.
      </Text>
      <Text style={emailStyles.paragraph}>
        Whenever you want to discuss a new idea or project, feel free to reach out directly on WhatsApp.
      </Text>
      <Section style={emailStyles.btnContainer}>
        <Link href={getContactWhatsAppUrl()} style={emailStyles.primaryButton}>
          Talk to us on WhatsApp
        </Link>
      </Section>
    </EmailLayout>
  );
}

export default WelcomeEmail;

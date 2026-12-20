import * as React from "react";
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Heading,
  Text,
  Link,
  Hr,
  Img,
  Preview,
  Row,
  Column,
} from "@react-email/components";

const DEFAULT_WA_DIGITS = "2347047606673";

export function getContactWhatsAppUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_WA_NUMBER ?? "").replace(/\D/g, "");
  const digits = configured && !/^2340+$/.test(configured) ? configured : DEFAULT_WA_DIGITS;
  return `https://wa.me/${digits}`;
}

export interface EmailLayoutProps {
  preview: string;
  heading: string;
  unsubscribeUrl?: string;
  children: React.ReactNode;
}

export function EmailLayout({
  preview,
  heading,
  unsubscribeUrl = "https://albertnellydigital.com/unsubscribe",
  children,
}: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={emailStyles.main}>
        <Container style={emailStyles.container}>
          <Section style={emailStyles.header}>
            <Row>
              <Column style={{ width: "58px", verticalAlign: "middle" }}>
                <Img
                  src="https://albertnellydigital.com/email-mark.png"
                  alt="Albert Nelly Digital Services"
                  width="45"
                  height="30"
                  style={emailStyles.logoImg}
                />
              </Column>
              <Column style={{ verticalAlign: "middle" }}>
                <Text style={emailStyles.logoText}>Albert Nelly</Text>
                <Text style={emailStyles.logoSub}>DIGITAL SERVICES</Text>
              </Column>
            </Row>
          </Section>

          <Section style={emailStyles.heroBanner}>
            <Heading as="h1" style={emailStyles.heroHeading}>
              {heading}
            </Heading>
          </Section>

          <Section style={emailStyles.content}>{children}</Section>

          <Hr style={emailStyles.divider} />

          <Section style={emailStyles.footer}>
            <Text style={emailStyles.footerText}>
              This is an automated message, so please do not reply to this email. For any
              inquiry, message us on WhatsApp.
            </Text>
            <Section style={emailStyles.footerBtnContainer}>
              <Link href={getContactWhatsAppUrl()} style={emailStyles.footerButton}>
                Chat with us on WhatsApp
              </Link>
            </Section>
            <Text style={emailStyles.footerText}>
              Albert Nelly Digital. You are receiving this email because you registered on our
              website.{" "}
              <Link href={unsubscribeUrl} style={emailStyles.footerLink}>
                Unsubscribe
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export const emailStyles: Record<string, React.CSSProperties> = {
  main: {
    backgroundColor: "#FAF8F5",
    fontFamily: "Arial, Helvetica, sans-serif",
    padding: "20px 0",
  },
  container: {
    maxWidth: "600px",
    margin: "0 auto",
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #E5E7EB",
  },
  header: {
    padding: "20px 24px",
    borderBottom: "1px solid #F3F4F6",
  },
  logoSub: { fontSize: "10px", letterSpacing: "1.5px", fontWeight: "bold", color: "#0A7D4A", margin: "2px 0 0" },
  logoImg: { display: "block", height: "auto", border: 0 },
  logoText: {
    fontSize: "18px",
    fontWeight: "bold",
    color: "#06281E",
    margin: 0,
  },
  heroBanner: {
    backgroundColor: "#E9F8F0",
    padding: "32px 24px",
  },
  heroHeading: {
    fontSize: "26px",
    fontWeight: "bold",
    color: "#06281E",
    margin: 0,
    lineHeight: "1.2",
  },
  content: {
    padding: "24px",
  },
  paragraph: {
    fontSize: "15px",
    lineHeight: "1.6",
    color: "#06281E",
    margin: "0 0 16px 0",
  },
  btnContainer: {
    marginTop: "24px",
    marginBottom: "16px",
  },
  primaryButton: {
    backgroundColor: "#F7B733",
    color: "#06281E",
    fontWeight: "bold",
    fontSize: "15px",
    padding: "12px 24px",
    borderRadius: "9999px",
    textDecoration: "none",
    display: "inline-block",
  },
  divider: {
    borderTop: "1px solid #E9F8F0",
    margin: 0,
  },
  footer: {
    padding: "20px 24px",
  },
  footerText: {
    fontSize: "12px",
    color: "#42594E",
    lineHeight: "1.5",
    margin: 0,
  },
  footerBtnContainer: {
    margin: "16px 0",
  },
  footerButton: {
    backgroundColor: "#25D366",
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: "13px",
    padding: "10px 18px",
    borderRadius: "9999px",
    textDecoration: "none",
    display: "inline-block",
  },
  footerLink: {
    color: "#06281E",
    textDecoration: "underline",
  },
};

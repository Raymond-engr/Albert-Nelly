import crypto from "crypto";
import { getAdminClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";

let warnedMissingSecret = false;

function getSecret(): string {
  const secret = process.env.UNSUBSCRIBE_SECRET;
  if (secret) return secret;

  if (process.env.NODE_ENV === "production" && !warnedMissingSecret) {
    warnedMissingSecret = true;
    logger.error("[unsubscribe] UNSUBSCRIBE_SECRET is not set in production; using fallback secret.");
  }

  return "albert-nelly-dev-unsubscribe-secret";
}

function getBaseSiteUrl(siteUrl?: string): string {
  return (siteUrl || process.env.SITE_URL || "https://albertnellydigital.com").replace(/\/$/, "");
}

/**
 * Creates an HMAC-SHA256 signature for a lead ID.
 * Returns a URL-safe token in format `${leadId}.${signature}`.
 */
export function signUnsubscribeToken(leadId: string): string {
  const secret = getSecret();
  const signature = crypto
    .createHmac("sha256", secret)
    .update(leadId)
    .digest("hex");
  return `${leadId}.${signature}`;
}

/**
 * Verifies an unsubscribe token.
 * Returns the leadId if valid, or null if tampered or invalid.
 */
export function verifyUnsubscribeToken(token: string): string | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [leadId, receivedSig] = parts;
  if (!leadId || !receivedSig) return null;

  const secret = getSecret();
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(leadId)
    .digest("hex");

  try {
    const receivedBuf = Buffer.from(receivedSig, "hex");
    const expectedBuf = Buffer.from(expectedSig, "hex");

    if (receivedBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(receivedBuf, expectedBuf)) return null;

    return leadId;
  } catch {
    return null;
  }
}

/**
 * Builds the human-friendly unsubscribe confirmation page URL.
 */
export function getUnsubscribeUrl(leadId: string, siteUrl?: string): string {
  const token = signUnsubscribeToken(leadId);
  return `${getBaseSiteUrl(siteUrl)}/unsubscribe?t=${encodeURIComponent(token)}`;
}

/**
 * Builds the RFC 8058 one-click unsubscribe API URL for List-Unsubscribe headers.
 */
export function getOneClickUnsubscribeUrl(leadId: string, siteUrl?: string): string {
  const token = signUnsubscribeToken(leadId);
  return `${getBaseSiteUrl(siteUrl)}/api/unsubscribe?t=${encodeURIComponent(token)}`;
}

export type UnsubscribeOutcome =
  | { ok: true; leadId: string }
  | { ok: false; reason: "missing_token" | "invalid_token" | "db_error"; error?: string };

/**
 * Validates an unsubscribe token and records `unsubscribed_at` on the lead.
 */
export async function unsubscribeLeadByToken(token: string | null | undefined): Promise<UnsubscribeOutcome> {
  if (!token) {
    return { ok: false, reason: "missing_token" };
  }

  const leadId = verifyUnsubscribeToken(token);
  if (!leadId) {
    return { ok: false, reason: "invalid_token" };
  }

  const admin = getAdminClient();
  if (admin) {
    const { error } = await admin
      .from("leads")
      .update({ unsubscribed_at: new Date().toISOString() })
      .eq("id", leadId);

    if (error) {
      logger.error("[unsubscribe] Failed to update lead unsubscribed_at", { leadId, error: error.message });
      return { ok: false, reason: "db_error", error: error.message };
    }
  }

  return { ok: true, leadId };
}

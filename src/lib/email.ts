import { Resend } from "resend";
import { logger } from "@/lib/logger";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
  unsubscribeUrl?: string;
  listUnsubscribeUrl?: string;
  headers?: Record<string, string>;
  tags?: Array<{ name: string; value: string }>;
}

export interface BatchEmailItem extends EmailOptions {
  to: string;
}

export interface SendResult {
  id: string;
  error?: string;
}

export interface BatchSendResult {
  results: SendResult[];
  successCount: number;
  failureCount: number;
}

let resendClient: Resend | null = null;
let cachedApiKey: string | undefined;
let warnedMockMode = false;

function getClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production" && !warnedMockMode) {
      warnedMockMode = true;
      logger.error("[email] RESEND_API_KEY is not set in production; emails are running in mock mode.");
    }
    return null;
  }
  if (!resendClient || cachedApiKey !== apiKey) {
    resendClient = new Resend(apiKey);
    cachedApiKey = apiKey;
  }
  return resendClient;
}

export function getDefaultFrom(): string {
  return process.env.EMAIL_FROM || "Albert Nelly Digital <info@albertnellydigital.com>";
}

/**
 * Normalizes headers and attaches RFC 8058 List-Unsubscribe headers when provided.
 */
function prepareHeaders(options: EmailOptions): Record<string, string> {
  const headers: Record<string, string> = { ...(options.headers || {}) };
  const targetUrl = options.listUnsubscribeUrl || options.unsubscribeUrl;
  if (targetUrl) {
    headers["List-Unsubscribe"] = `<${targetUrl}>`;
    headers["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
  }
  return headers;
}

/**
 * Sends a single email via Resend or returns a mock ID when unconfigured.
 */
export async function sendEmail(options: EmailOptions): Promise<SendResult> {
  const client = getClient();
  const from = options.from || getDefaultFrom();
  const headers = prepareHeaders(options);

  if (!client) {
    const mockId = `mock_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    return { id: mockId };
  }

  try {
    const { data, error } = await client.emails.send({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
      replyTo: options.replyTo,
      headers,
      tags: options.tags,
    });

    if (error || !data) {
      return { id: "", error: error?.message || "Failed to send email" };
    }

    return { id: data.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected email delivery error";
    return { id: "", error: message };
  }
}

/**
 * Sends a batch of emails, partitioning into chunks of 100 to stay within Resend limits.
 */
export async function sendBatch(items: BatchEmailItem[]): Promise<BatchSendResult> {
  if (items.length === 0) {
    return { results: [], successCount: 0, failureCount: 0 };
  }

  const client = getClient();
  const chunkSize = 100;
  const allResults: SendResult[] = [];

  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);

    if (!client) {
      for (let k = 0; k < chunk.length; k++) {
        const mockId = `mock_batch_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        allResults.push({ id: mockId });
      }
      continue;
    }

    try {
      const payload = chunk.map((item) => ({
        from: item.from || getDefaultFrom(),
        to: item.to,
        subject: item.subject,
        html: item.html,
        text: item.text,
        replyTo: item.replyTo,
        headers: prepareHeaders(item),
        tags: item.tags,
      }));

      const { data, error } = await client.batch.send(payload);
      const batchRows = data?.data;

      if (error || !Array.isArray(batchRows)) {
        const errMsg = error?.message || "Batch send failed";
        for (let k = 0; k < chunk.length; k++) {
          allResults.push({ id: "", error: errMsg });
        }
      } else {
        for (let k = 0; k < chunk.length; k++) {
          const res = batchRows[k];
          if (res?.id) {
            allResults.push({ id: res.id });
          } else {
            allResults.push({ id: "", error: "Missing email ID from provider response" });
          }
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Batch send exception";
      for (let k = 0; k < chunk.length; k++) {
        allResults.push({ id: "", error: errMsg });
      }
    }
  }

  const successCount = allResults.filter((r) => !!r.id && !r.error).length;
  const failureCount = allResults.length - successCount;

  return { results: allResults, successCount, failureCount };
}

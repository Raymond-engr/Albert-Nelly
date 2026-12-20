import { NextResponse } from "next/server";
import { unsubscribeLeadByToken } from "@/lib/unsubscribe";

async function extractToken(req: Request): Promise<string | null> {
  const url = new URL(req.url);
  const queryToken = url.searchParams.get("t");
  if (queryToken) return queryToken;

  if (req.method === "POST") {
    const contentType = req.headers.get("content-type") || "";
    try {
      if (contentType.includes("application/json")) {
        const body = (await req.json()) as { t?: unknown; token?: unknown };
        if (typeof body.t === "string") return body.t;
        if (typeof body.token === "string") return body.token;
      } else if (contentType.includes("application/x-www-form-urlencoded")) {
        const text = await req.text();
        const params = new URLSearchParams(text);
        return params.get("t") || params.get("token");
      }
    } catch {
      return null;
    }
  }

  return null;
}

async function handleUnsubscribe(req: Request) {
  const token = await extractToken(req);
  const outcome = await unsubscribeLeadByToken(token);

  if (!outcome.ok) {
    const status = outcome.reason === "db_error" ? 500 : 400;
    const message =
      outcome.reason === "missing_token"
        ? "Missing unsubscribe token."
        : outcome.reason === "invalid_token"
          ? "Invalid unsubscribe token."
          : "Failed to unsubscribe.";
    return NextResponse.json({ ok: false, error: message }, { status });
  }

  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  return handleUnsubscribe(req);
}

export async function GET(req: Request) {
  return handleUnsubscribe(req);
}

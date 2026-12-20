import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/webhooks/email/route";
import * as adminModule from "@/lib/supabase/admin";

describe("POST /api/webhooks/email", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.EMAIL_WEBHOOK_SECRET;
  });

  it("updates delivered_at timestamp on email.delivered event", async () => {
    const updateSpy = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: null, error: null }),
    });

    const mockAdmin = {
      from: vi.fn().mockReturnValue({
        update: updateSpy,
      }),
    };

    vi.spyOn(adminModule, "getAdminClient").mockReturnValue(mockAdmin as unknown as ReturnType<typeof adminModule.getAdminClient>);

    const req = new Request("http://localhost:3000/api/webhooks/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "email.delivered",
        data: {
          email_id: "resend_12345",
          tags: { recipient_id: "rec-999" },
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ delivered_at: expect.any(String) })
    );
  });

  it("rejects request if secret is set and signature is invalid or missing", async () => {
    process.env.EMAIL_WEBHOOK_SECRET = "test-secret";
    const req = new Request("http://localhost:3000/api/webhooks/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "email.delivered", data: {} }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("accepts request if secret is set and signature is valid", async () => {
    process.env.EMAIL_WEBHOOK_SECRET = "test-secret";
    const crypto = await import("crypto");
    const bodyStr = JSON.stringify({
      type: "email.delivered",
      data: { email_id: "resend_valid_1", tags: { recipient_id: "rec-valid" } },
    });
    const sig = crypto.createHmac("sha256", "test-secret").update(bodyStr).digest("hex");

    const updateSpy = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: null, error: null }),
    });
    const mockAdmin = {
      from: vi.fn().mockReturnValue({
        update: updateSpy,
      }),
    };
    vi.spyOn(adminModule, "getAdminClient").mockReturnValue(mockAdmin as unknown as ReturnType<typeof adminModule.getAdminClient>);

    const req = new Request("http://localhost:3000/api/webhooks/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-signature": sig,
      },
      body: bodyStr,
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(updateSpy).toHaveBeenCalled();
  });

  it("unsubscribes lead on hard bounce", async () => {
    const leadUpdateSpy = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: null, error: null }),
    });

    const mockAdmin = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === "campaign_recipients") {
          return {
            update: vi.fn().mockReturnValue({
              eq: vi.fn().mockResolvedValue({ data: null, error: null }),
            }),
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: { lead_id: "lead-bounce-1" },
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === "leads") {
          return {
            update: leadUpdateSpy,
          };
        }
        return {};
      }),
    };

    vi.spyOn(adminModule, "getAdminClient").mockReturnValue(mockAdmin as unknown as ReturnType<typeof adminModule.getAdminClient>);

    const req = new Request("http://localhost:3000/api/webhooks/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "email.bounced",
        data: {
          email_id: "resend_bounce_123",
          tags: { recipient_id: "rec-bounced-1" },
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(leadUpdateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ unsubscribed_at: expect.any(String) })
    );
  });

  it("validates Svix webhook signatures and rejects stale timestamps", async () => {
    const crypto = await import("crypto");
    const rawSecret = Buffer.from("super-secret-bytes").toString("base64");
    process.env.EMAIL_WEBHOOK_SECRET = `whsec_${rawSecret}`;

    const bodyStr = JSON.stringify({
      type: "email.opened",
      data: { email_id: "resend_svix_1" },
    });

    const msgId = "msg_123";
    const freshTs = String(Math.floor(Date.now() / 1000));
    const freshSig = crypto
      .createHmac("sha256", Buffer.from(rawSecret, "base64"))
      .update(`${msgId}.${freshTs}.${bodyStr}`)
      .digest("base64");

    const updateSpy = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: null, error: null }),
    });
    vi.spyOn(adminModule, "getAdminClient").mockReturnValue({
      from: vi.fn().mockReturnValue({ update: updateSpy }),
    } as unknown as ReturnType<typeof adminModule.getAdminClient>);

    const validRes = await POST(
      new Request("http://localhost:3000/api/webhooks/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "svix-id": msgId,
          "svix-timestamp": freshTs,
          "svix-signature": `v1,${freshSig}`,
        },
        body: bodyStr,
      })
    );
    expect(validRes.status).toBe(200);

    const staleTs = String(Math.floor(Date.now() / 1000) - 600);
    const staleSig = crypto
      .createHmac("sha256", Buffer.from(rawSecret, "base64"))
      .update(`${msgId}.${staleTs}.${bodyStr}`)
      .digest("base64");

    const staleRes = await POST(
      new Request("http://localhost:3000/api/webhooks/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "svix-id": msgId,
          "svix-timestamp": staleTs,
          "svix-signature": `v1,${staleSig}`,
        },
        body: bodyStr,
      })
    );
    expect(staleRes.status).toBe(401);
  });

  it("falls back to provider_id lookup on bounce when tags.recipient_id is missing", async () => {
    const leadUpdateEq = vi.fn().mockResolvedValue({ data: null, error: null });
    const leadUpdateSpy = vi.fn().mockReturnValue({ eq: leadUpdateEq });

    const mockAdmin = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === "campaign_recipients") {
          return {
            update: vi.fn().mockReturnValue({
              eq: vi.fn().mockResolvedValue({ data: null, error: null }),
            }),
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: { lead_id: "lead-from-provider" },
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === "leads") {
          return { update: leadUpdateSpy };
        }
        return {};
      }),
    };
    vi.spyOn(adminModule, "getAdminClient").mockReturnValue(
      mockAdmin as unknown as ReturnType<typeof adminModule.getAdminClient>
    );

    const res = await POST(
      new Request("http://localhost:3000/api/webhooks/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "email.bounced",
          data: { email_id: "resend_bounce_no_tags" },
        }),
      })
    );
    expect(res.status).toBe(200);
    expect(leadUpdateEq).toHaveBeenCalledWith("id", "lead-from-provider");
  });
});

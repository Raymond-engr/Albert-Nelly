import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST, GET } from "@/app/api/unsubscribe/route";
import * as adminModule from "@/lib/supabase/admin";
import { signUnsubscribeToken } from "@/lib/unsubscribe";

describe("/api/unsubscribe (RFC 8058 one-click)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.UNSUBSCRIBE_SECRET = "test-unsubscribe-secret";
  });

  it("handles POST with query token and marks lead unsubscribed", async () => {
    const leadId = "lead-one-click-1";
    const token = signUnsubscribeToken(leadId);

    const eqSpy = vi.fn().mockResolvedValue({ data: null, error: null });
    const updateSpy = vi.fn().mockReturnValue({ eq: eqSpy });
    vi.spyOn(adminModule, "getAdminClient").mockReturnValue({
      from: vi.fn().mockReturnValue({ update: updateSpy }),
    } as unknown as ReturnType<typeof adminModule.getAdminClient>);

    const req = new Request(
      `http://localhost:3000/api/unsubscribe?t=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      }
    );

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ unsubscribed_at: expect.any(String) })
    );
    expect(eqSpy).toHaveBeenCalledWith("id", leadId);
  });

  it("rejects missing and invalid tokens with 400", async () => {
    const missing = await POST(new Request("http://localhost:3000/api/unsubscribe", { method: "POST" }));
    expect(missing.status).toBe(400);

    const invalid = await GET(new Request("http://localhost:3000/api/unsubscribe?t=bad.token"));
    expect(invalid.status).toBe(400);
  });
});

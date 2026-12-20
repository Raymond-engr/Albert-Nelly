import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockFrom = vi.fn();
vi.mock("@supabase/supabase-js", () => ({ createClient: vi.fn(() => ({ from: mockFrom })) }));

/** Every table answers with an empty list, except the ones passed in. */
function tables(rows: Record<string, unknown>) {
  mockFrom.mockImplementation((table: string) => {
    const chain: Record<string, unknown> = {};
    chain.select = vi.fn().mockReturnValue(chain);
    chain.eq = vi.fn().mockReturnValue(chain);
    chain.order = vi.fn().mockReturnValue(chain);
    chain.maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
    chain.then = (fn: (res: unknown) => unknown) => Promise.resolve(rows[table] ?? { data: [], error: null }).then(fn);
    return chain;
  });
}

describe("getSiteContent: highlights", () => {
  const originalEnv = { ...process.env };
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-key";
  });
  afterEach(() => { process.env = { ...originalEnv }; });

  it("has none by default, which keeps the section off the page", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    const { getSiteContent } = await import("@/lib/site-content");
    expect((await getSiteContent()).highlights).toEqual([]);
  });

  it("maps published rows in thread order and keeps empty captions and alt text empty", async () => {
    tables({
      highlight_items: {
        data: [
          { id: "a", kind: "photo", image_path: "highlights/h1.jpg", width: 3024, height: 4032, caption: "Ada, Lagos", alt: "", published: true },
          { id: "b", kind: "chat", image_path: "highlights/h2.png", width: 1170, height: 2532, caption: "", alt: "Chat about a logo job", published: true },
          { id: "c", kind: "photo", image_path: "", width: 1, height: 1, caption: "", alt: "", published: true },
        ],
        error: null,
      },
    });
    const { getSiteContent } = await import("@/lib/site-content");
    const { highlights } = await getSiteContent();
    expect(highlights).toEqual([
      { id: "a", kind: "photo", imagePath: "highlights/h1.jpg", w: 3024, h: 4032, caption: "Ada, Lagos", alt: "" },
      { id: "b", kind: "chat", imagePath: "highlights/h2.png", w: 1170, h: 2532, caption: "", alt: "Chat about a logo job" },
    ]);
  });

  it("stays empty when the table does not exist yet", async () => {
    tables({ highlight_items: { data: null, error: { message: "relation does not exist" } } });
    const { getSiteContent } = await import("@/lib/site-content");
    expect((await getSiteContent()).highlights).toEqual([]);
  });
});

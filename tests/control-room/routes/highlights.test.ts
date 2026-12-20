import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as createHighlight } from "@/app/api/control-room/highlights/route";
import { PATCH as updateHighlight, DELETE as deleteHighlight } from "@/app/api/control-room/highlights/[id]/route";
import { POST as upload } from "@/app/api/control-room/uploads/route";
import { createJsonRequest } from "../../mocks/request";
import { createMockSupabase, type MockStaff } from "../../mocks/supabase";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

const staff = (role: MockStaff["role"]): MockStaff => ({ id: "u1", name: "Staff", email: "s@albertnelly.com", role, status: "active" });
const good = { kind: "photo", imagePath: "highlights/h1abc.jpg", width: 3024, height: 4032, caption: " Ada, Lagos ", alt: "", published: true };

/** The mock client plus the storage and rpc parts the Highlights routes use. */
function setup(role: MockStaff["role"], queryResults?: Parameters<typeof createMockSupabase>[0] extends infer O ? (O extends { queryResults?: infer Q } ? Q : never) : never) {
  const remove = vi.fn().mockResolvedValue({ error: null });
  const createSignedUploadUrl = vi.fn().mockResolvedValue({ data: { signedUrl: "https://x.supabase.co/upload?t=1", token: "t" }, error: null });
  const base = createMockSupabase({ staff: staff(role), queryResults });
  const client = { ...base, rpc: vi.fn().mockResolvedValue({ data: null, error: null }), storage: { from: vi.fn().mockReturnValue({ remove, createSignedUploadUrl }) } };
  vi.mocked(createClient).mockResolvedValue(client as never);
  return { client, remove, createSignedUploadUrl };
}
const ctx = (id = "a") => ({ params: Promise.resolve({ id }) });

describe("POST /api/control-room/highlights", () => {
  beforeEach(() => vi.clearAllMocks());

  it("adds a highlight at the end of the thread and refreshes the home page", async () => {
    const { client } = setup("content", { highlight_items: { data: { id: "new", position: 4, kind: "photo", image_path: good.imagePath, width: 3024, height: 4032, caption: "Ada, Lagos", alt: "", published: true }, error: null } });
    const res = await createHighlight(createJsonRequest("/api/control-room/highlights", good));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.data).toMatchObject({ id: "new", kind: "photo", imagePath: "highlights/h1abc.jpg", width: 3024, height: 4032, caption: "Ada, Lagos" });
    const chains = vi.mocked(client.from).mock.results.map((r) => r.value as { insert: ReturnType<typeof vi.fn> });
    const insert = chains.map((c) => c.insert).find((i) => i.mock.calls.length)!;
    expect(insert.mock.calls[0][0]).toMatchObject({ position: 5, caption: "Ada, Lagos", image_path: "highlights/h1abc.jpg" });
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("refuses an image path outside highlights/", async () => {
    setup("owner");
    const res = await createHighlight(createJsonRequest("/api/control-room/highlights", { ...good, imagePath: "work/secret.jpg" }));
    expect(res.status).toBe(422);
    const res2 = await createHighlight(createJsonRequest("/api/control-room/highlights", { ...good, imagePath: "highlights/../work/x.jpg" }));
    expect(res2.status).toBe(422);
  });

  it("needs an image and its size", async () => {
    setup("owner");
    expect((await createHighlight(createJsonRequest("/api/control-room/highlights", { kind: "photo" }))).status).toBe(422);
    expect((await createHighlight(createJsonRequest("/api/control-room/highlights", { ...good, width: 0 }))).status).toBe(422);
    expect((await createHighlight(createJsonRequest("/api/control-room/highlights", { ...good, kind: "video" }))).status).toBe(422);
  });

  it("keeps sales and finance out", async () => {
    setup("sales");
    expect((await createHighlight(createJsonRequest("/api/control-room/highlights", good))).status).toBe(403);
    setup("finance");
    expect((await createHighlight(createJsonRequest("/api/control-room/highlights", good))).status).toBe(403);
  });
});

describe("PATCH and DELETE /api/control-room/highlights/[id]", () => {
  beforeEach(() => vi.clearAllMocks());

  it("moves a highlight later by renumbering the thread", async () => {
    const rows = [{ id: "a", position: 1 }, { id: "b", position: 2 }, { id: "c", position: 3 }];
    const { client } = setup("owner", { highlight_items: { data: rows, error: null } });
    const res = await updateHighlight(createJsonRequest("/api/control-room/highlights/a", { move: "later" }, "PATCH"), ctx("a"));
    expect(res.status).toBe(200);
    // The thread becomes b, a, c: b takes position 1 and a takes position 2. c keeps 3, so it is not written.
    const chains = vi.mocked(client.from).mock.results.map((r) => r.value as { update: ReturnType<typeof vi.fn>; eq: ReturnType<typeof vi.fn> }).filter((c) => c.update.mock.calls.length);
    expect(chains.map((c) => c.update.mock.calls[0][0])).toEqual([{ position: 1 }, { position: 2 }]);
    expect(chains.map((c) => c.eq.mock.calls[0])).toEqual([["id", "b"], ["id", "a"]]);
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("does nothing when the first highlight moves earlier", async () => {
    const { client } = setup("owner", { highlight_items: { data: [{ id: "a", position: 1 }, { id: "b", position: 2 }], error: null } });
    const res = await updateHighlight(createJsonRequest("/api/control-room/highlights/a", { move: "earlier" }, "PATCH"), ctx("a"));
    expect(res.status).toBe(200);
    const updates = vi.mocked(client.from).mock.results.flatMap((r) => (r.value as { update: ReturnType<typeof vi.fn> }).update.mock.calls);
    expect(updates).toHaveLength(0);
  });

  it("removes the old file when the image is replaced", async () => {
    const { remove } = setup("content", { highlight_items: { data: { id: "a", image_path: "highlights/old.jpg", kind: "photo", caption: "", width: 10, height: 10, alt: "", published: true }, error: null } });
    const res = await updateHighlight(createJsonRequest("/api/control-room/highlights/a", { imagePath: "highlights/new.jpg", width: 10, height: 10 }, "PATCH"), ctx("a"));
    expect(res.status).toBe(200);
    expect(remove).toHaveBeenCalledWith(["highlights/old.jpg"]);
  });

  it("deletes the row and its file, and ignores a path outside highlights/", async () => {
    const a = setup("owner", { highlight_items: { data: { caption: "Ada", kind: "photo", image_path: "highlights/h1abc.jpg" }, error: null } });
    expect((await deleteHighlight(createJsonRequest("/api/control-room/highlights/a", undefined, "DELETE"), ctx("a"))).status).toBe(200);
    expect(a.remove).toHaveBeenCalledWith(["highlights/h1abc.jpg"]);

    const b = setup("owner", { highlight_items: { data: { caption: "", kind: "photo", image_path: "work/precious.jpg" }, error: null } });
    expect((await deleteHighlight(createJsonRequest("/api/control-room/highlights/b", undefined, "DELETE"), ctx("b"))).status).toBe(200);
    expect(b.remove).not.toHaveBeenCalled();
  });

  it("rejects an unknown move", async () => {
    setup("owner");
    const res = await updateHighlight(createJsonRequest("/api/control-room/highlights/a", { move: "sideways" }, "PATCH"), ctx("a"));
    expect(res.status).toBe(422);
  });
});

describe("POST /api/control-room/uploads for highlights", () => {
  beforeEach(() => vi.clearAllMocks());

  it("signs an upload into highlights/ for content staff", async () => {
    const { createSignedUploadUrl } = setup("content");
    const res = await upload(createJsonRequest("/api/control-room/uploads", { entityType: "highlight", entityId: "h1abc", contentType: "image/jpeg", size: 9 * 1024 * 1024 }));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.data.path).toBe("highlights/h1abc.jpg");
    expect(createSignedUploadUrl).toHaveBeenCalledWith("highlights/h1abc.jpg", { upsert: true });
  });

  it("refuses HEIC, oversize files and ids that could escape the folder", async () => {
    setup("owner");
    const base = { entityType: "highlight", entityId: "h1abc", contentType: "image/jpeg", size: 1024 };
    expect((await upload(createJsonRequest("/api/control-room/uploads", { ...base, contentType: "image/heic" }))).status).toBe(400);
    expect((await upload(createJsonRequest("/api/control-room/uploads", { ...base, size: 13 * 1024 * 1024 }))).status).toBe(400);
    expect((await upload(createJsonRequest("/api/control-room/uploads", { ...base, entityId: "../work/x" }))).status).toBe(400);
  });
});

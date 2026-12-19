import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  validateUpload,
  getStoragePath,
  getPublicMediaUrl,
  MEDIA_BUCKET,
} from "@/lib/media";

describe("Media Helpers", () => {
  const originalEnv = process.env.NEXT_PUBLIC_SUPABASE_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://xyzcompany.supabase.co";
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalEnv;
  });

  it("validates allowed work screenshot formats and sizes", () => {
    // Valid 100 KB WebP
    const res1 = validateUpload("work", "image/webp", 100 * 1024);
    expect(res1.valid).toBe(true);
    expect(res1.warning).toBeUndefined();

    // Valid 200 KB WebP (triggers advisory warning)
    const res2 = validateUpload("work", "image/webp", 200 * 1024);
    expect(res2.valid).toBe(true);
    expect(res2.warning).toContain("Recommended budget for screenshots is 150 KB");

    // Over 500 KB (rejected)
    const res3 = validateUpload("work", "image/webp", 550 * 1024);
    expect(res3.valid).toBe(false);
    expect(res3.error).toContain("exceeds the maximum limit");

    // Disallowed MIME type
    const res4 = validateUpload("work", "image/gif", 50 * 1024);
    expect(res4.valid).toBe(false);
    expect(res4.error).toContain("Unsupported file type");
  });

  it("validates allowed partner logo formats and sizes", () => {
    const allowedMimes = [
      "image/svg+xml",
      "image/webp",
      "image/png",
      "image/jpeg",
      "image/gif",
      "image/avif",
      "image/x-icon",
      "image/vnd.microsoft.icon",
      "image/bmp",
    ];

    for (const mime of allowedMimes) {
      expect(validateUpload("partner", mime, 5 * 1024 * 1024).valid).toBe(true);
    }

    // Over 5 MB logo rejected
    const tooLarge = validateUpload("partner", "image/png", 5 * 1024 * 1024 + 1);
    expect(tooLarge.valid).toBe(false);
    expect(tooLarge.error).toContain("exceeds the maximum limit of 5 MB");

    // Disallowed MIME
    const unsupported = validateUpload("partner", "application/pdf", 50 * 1024);
    expect(unsupported.valid).toBe(false);
    expect(unsupported.error).toContain("Unsupported file type");
  });

  it("derives deterministic storage paths based on entity type and content type", () => {
    expect(getStoragePath("work", "w123", "image/webp")).toBe("work/w123.webp");
    expect(getStoragePath("work", "w123", "image/png")).toBe("work/w123.png");
    expect(getStoragePath("partner", "p456", "image/svg+xml")).toBe("partners/p456.svg");
    expect(getStoragePath("partner", "p456", "image/webp")).toBe("partners/p456.webp");
    expect(getStoragePath("partner", "p456", "image/jpeg")).toBe("partners/p456.jpg");
    expect(getStoragePath("partner", "p456", "image/gif")).toBe("partners/p456.gif");
    expect(getStoragePath("partner", "p456", "image/avif")).toBe("partners/p456.avif");
    expect(getStoragePath("partner", "p456", "image/x-icon")).toBe("partners/p456.ico");
    expect(getStoragePath("partner", "p456", "image/vnd.microsoft.icon")).toBe("partners/p456.ico");
    expect(getStoragePath("partner", "p456", "image/bmp")).toBe("partners/p456.bmp");
  });

  it("resolves public storage URLs cleanly", () => {
    const url = getPublicMediaUrl("work/w123.webp");
    expect(url).toBe(`https://xyzcompany.supabase.co/storage/v1/object/public/${MEDIA_BUCKET}/work/w123.webp`);

    // Absolute URLs returned as-is
    expect(getPublicMediaUrl("https://cdn.example.com/pic.png")).toBe("https://cdn.example.com/pic.png");
    expect(getPublicMediaUrl(null)).toBeNull();
  });
});

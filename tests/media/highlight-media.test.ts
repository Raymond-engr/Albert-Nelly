import { describe, it, expect } from "vitest";
import { validateUpload, getStoragePath } from "@/lib/media";

describe("Highlights media", () => {
  it("accepts a 10 MB camera JPEG and a screenshot PNG without a size warning", () => {
    expect(validateUpload("highlight", "image/jpeg", 10 * 1024 * 1024)).toEqual({ valid: true, warning: undefined });
    expect(validateUpload("highlight", "image/png", 3 * 1024 * 1024).valid).toBe(true);
    expect(validateUpload("highlight", "image/webp", 800 * 1024).valid).toBe(true);
  });

  it("rejects files over 12 MB", () => {
    const res = validateUpload("highlight", "image/jpeg", 12 * 1024 * 1024 + 1);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("12 MB");
  });

  it("explains HEIC instead of listing formats", () => {
    const res = validateUpload("highlight", "image/heic", 2 * 1024 * 1024);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("HEIC");
    expect(res.error).toContain("JPEG");
  });

  it("rejects formats a photo or screenshot should not use", () => {
    expect(validateUpload("highlight", "image/gif", 1024).valid).toBe(false);
    expect(validateUpload("highlight", "image/svg+xml", 1024).valid).toBe(false);
  });

  it("stores highlights under highlights/ with the right extension", () => {
    expect(getStoragePath("highlight", "h1abc", "image/jpeg")).toBe("highlights/h1abc.jpg");
    expect(getStoragePath("highlight", "h1abc", "image/png")).toBe("highlights/h1abc.png");
    expect(getStoragePath("highlight", "h1abc", "image/webp")).toBe("highlights/h1abc.webp");
  });

  it("keeps the old limits for work screenshots and partner logos", () => {
    expect(validateUpload("work", "image/jpeg", 600 * 1024).valid).toBe(false);
    expect(validateUpload("partner", "image/png", 4 * 1024 * 1024).valid).toBe(true);
    expect(getStoragePath("work", "w1", "image/webp")).toBe("work/w1.webp");
    expect(getStoragePath("partner", "p1", "image/png")).toBe("partners/p1.png");
  });
});

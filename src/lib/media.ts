export const MEDIA_BUCKET = "site-media";

export const LIMITS = {
  work: {
    maxBytes: 500 * 1024, // 500 KB hard limit
    budgetBytes: 150 * 1024, // 150 KB recommended
    allowedMime: ["image/webp", "image/png", "image/jpeg"],
    defaultExt: "webp",
  },
  /** Photos from a phone camera and WhatsApp chat screenshots. Kept as uploaded; the site's image optimiser makes the smaller versions. */
  highlight: {
    maxBytes: 12 * 1024 * 1024, // 12 MB hard limit
    budgetBytes: 12 * 1024 * 1024,
    allowedMime: ["image/webp", "image/png", "image/jpeg"],
    defaultExt: "jpg",
  },
  partner: {
    maxBytes: 5 * 1024 * 1024, // 5 MB hard limit
    budgetBytes: 5 * 1024 * 1024,
    allowedMime: [
      "image/svg+xml",
      "image/webp",
      "image/png",
      "image/jpeg",
      "image/gif",
      "image/avif",
      "image/x-icon",
      "image/vnd.microsoft.icon",
      "image/bmp",
    ],
    defaultExt: "webp",
  },
} as const;

export type MediaEntity = "work" | "partner" | "highlight";

function formatByteLimit(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  return `${Math.round(bytes / 1024)} KB`;
}

export function validateUpload(
  entityType: MediaEntity,
  contentType: string,
  size: number
): { valid: boolean; error?: string; warning?: string } {
  const config = LIMITS[entityType];
  if (!config) {
    return { valid: false, error: "Invalid entity type." };
  }

  const normalizedMime = contentType.toLowerCase().split(";")[0].trim();
  if (normalizedMime === "image/heic" || normalizedMime === "image/heif") {
    return { valid: false, error: "HEIC photos cannot be shown on the web. Export the photo as JPEG (on an iPhone, choose Most Compatible) and upload that." };
  }
  if (!config.allowedMime.includes(normalizedMime as never)) {
    return {
      valid: false,
      error: `Unsupported file type "${normalizedMime}". Allowed formats: ${config.allowedMime.join(", ")}`,
    };
  }

  if (size > config.maxBytes) {
    return {
      valid: false,
      error: `File size exceeds the maximum limit of ${formatByteLimit(config.maxBytes)}.`,
    };
  }

  const warning =
    entityType === "work" && size > config.budgetBytes
      ? `File size is ${Math.round(size / 1024)} KB. Recommended budget for screenshots is 150 KB.`
      : undefined;

  return { valid: true, warning };
}

export function getStoragePath(
  entityType: MediaEntity,
  entityId: string,
  contentType: string
): string {
  let ext = "webp";
  const mime = contentType.toLowerCase();
  if (mime.includes("svg")) ext = "svg";
  else if (mime.includes("png")) ext = "png";
  else if (mime.includes("jpeg") || mime.includes("jpg")) ext = "jpg";
  else if (mime.includes("gif")) ext = "gif";
  else if (mime.includes("avif")) ext = "avif";
  else if (mime.includes("icon")) ext = "ico";
  else if (mime.includes("bmp")) ext = "bmp";

  const folder = entityType === "work" ? "work" : entityType === "highlight" ? "highlights" : "partners";
  return `${folder}/${entityId}.${ext}`;
}

export function getPublicMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;

  const cleanPath = path.replace(/^\//, "");
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return `/${cleanPath}`;

  const cleanBase = supabaseUrl.replace(/\/$/, "");
  return `${cleanBase}/storage/v1/object/public/${MEDIA_BUCKET}/${cleanPath}`;
}

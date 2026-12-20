import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { HttpError } from "./guard";
import { MEDIA_BUCKET } from "@/lib/media";

/** Highlights images always live under highlights/. The path is checked so a request cannot point a row at (or delete) another file in the bucket. */
export const HIGHLIGHT_PATH = /^highlights\/[A-Za-z0-9_-]{1,80}\.(jpg|png|webp)$/;

const MAX_SIDE = 20000;

export type HighlightFields = {
  kind?: "photo" | "chat";
  imagePath?: string;
  width?: number;
  height?: number;
  caption?: string;
  alt?: string;
  published?: boolean;
};

/** Reads and checks the fields of a create or update request. Only the fields that were sent are returned (as database columns). */
export function readHighlightFields(body: Record<string, unknown>, creating: boolean): Record<string, unknown> {
  const out: Record<string, unknown> = {};

  if (body.kind !== undefined) {
    if (body.kind !== "photo" && body.kind !== "chat") throw new HttpError(422, "Type must be photo or chat.");
    out.kind = body.kind;
  }
  if (body.imagePath !== undefined) {
    if (typeof body.imagePath !== "string" || !HIGHLIGHT_PATH.test(body.imagePath)) throw new HttpError(422, "The image is missing or was not uploaded to Highlights.");
    out.image_path = body.imagePath;
  } else if (creating) {
    throw new HttpError(422, "Upload an image first.");
  }
  for (const key of ["width", "height"] as const) {
    if (body[key] !== undefined) {
      const n = Number(body[key]);
      if (!Number.isInteger(n) || n < 1 || n > MAX_SIDE) throw new HttpError(422, "The image size could not be read. Choose the file again.");
      out[key] = n;
    } else if (creating) {
      throw new HttpError(422, "The image size could not be read. Choose the file again.");
    }
  }
  if (body.caption !== undefined) {
    const caption = String(body.caption).trim();
    if (caption.length > 200) throw new HttpError(422, "The caption can be up to 200 characters.");
    out.caption = caption;
  }
  if (body.alt !== undefined) {
    const alt = String(body.alt).trim();
    if (alt.length > 300) throw new HttpError(422, "The description can be up to 300 characters.");
    out.alt = alt;
  }
  if (body.published !== undefined) out.published = Boolean(body.published);
  return out;
}

/** Deletes an uploaded file once nothing points at it. A failure is only logged: a leftover file is harmless, a failed save is not. */
export async function removeHighlightFile(supabase: SupabaseClient, path: unknown): Promise<void> {
  if (typeof path !== "string" || !HIGHLIGHT_PATH.test(path)) return;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([path]);
  if (error) console.warn("[highlights] could not remove", path, error.message);
}

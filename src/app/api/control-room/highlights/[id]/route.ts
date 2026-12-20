import { revalidatePath } from "next/cache";
import { requireStaff, handle, HttpError } from "@/lib/control-room/server/guard";
import { rowToHighlight } from "@/lib/control-room/server/mappers";
import { readHighlightFields, removeHighlightFile } from "@/lib/control-room/server/highlights";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await ctx.params;
    const { supabase } = await requireStaff("highlights", "edit");

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      throw new HttpError(400, "Invalid JSON payload.");
    }

    // "move" swaps this highlight with the one before or after it on the thread.
    if (body.move !== undefined) {
      if (body.move !== "earlier" && body.move !== "later") throw new HttpError(422, "Move must be earlier or later.");
      const { data: rows, error: listError } = await supabase.from("highlight_items").select("id,position").order("position");
      if (listError || !rows) throw new HttpError(400, listError?.message || "Could not read the highlights.");
      const at = rows.findIndex((r) => String(r.id) === id);
      if (at < 0) throw new HttpError(404, "Highlight not found.");
      const to = body.move === "earlier" ? at - 1 : at + 1;
      if (to >= 0 && to < rows.length) {
        // Renumber the whole thread 1..n with the two swapped. The list is short, and it also repairs any ties left by earlier edits.
        const next = [...rows];
        [next[at], next[to]] = [next[to], next[at]];
        const changed = next.map((r, i) => ({ id: String(r.id), position: i + 1, was: Number(r.position) })).filter((r) => r.position !== r.was);
        const results = await Promise.all(changed.map((r) => supabase.from("highlight_items").update({ position: r.position }).eq("id", r.id)));
        const failed = results.find((r) => r.error);
        if (failed?.error) throw new HttpError(400, failed.error.message);
        await supabase.rpc("log_activity", { p_action: "Moved a highlight", p_target: id });
        revalidatePath("/");
      }
      return { ok: true, id };
    }

    const updates = readHighlightFields(body, false);
    const { data: before } = await supabase.from("highlight_items").select("image_path").eq("id", id).maybeSingle();

    const { data: updated, error } = await supabase.from("highlight_items").update(updates).eq("id", id).select("*").single();
    if (error || !updated) throw new HttpError(error ? 400 : 404, error?.message || "Highlight not found.");

    // A replaced image leaves the old file behind: remove it once the row points at the new one.
    if (updates.image_path && before?.image_path && before.image_path !== updates.image_path) await removeHighlightFile(supabase, before.image_path);

    await supabase.rpc("log_activity", { p_action: "Edited a highlight", p_target: String(updated.caption || updated.kind) });

    revalidatePath("/");
    return rowToHighlight(updated);
  });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await ctx.params;
    const { supabase } = await requireStaff("highlights", "edit");

    const { data: before } = await supabase.from("highlight_items").select("caption,kind,image_path").eq("id", id).maybeSingle();
    const { error } = await supabase.from("highlight_items").delete().eq("id", id);
    if (error) throw new HttpError(400, error.message);
    await removeHighlightFile(supabase, before?.image_path);

    await supabase.rpc("log_activity", { p_action: "Removed a highlight", p_target: String(before?.caption || before?.kind || "") });

    revalidatePath("/");
    return { ok: true, id };
  });
}

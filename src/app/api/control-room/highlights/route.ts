import { revalidatePath } from "next/cache";
import { requireStaff, handle, HttpError } from "@/lib/control-room/server/guard";
import { rowToHighlight } from "@/lib/control-room/server/mappers";
import { readHighlightFields } from "@/lib/control-room/server/highlights";

export async function POST(req: Request) {
  return handle(async () => {
    const { supabase } = await requireStaff("highlights", "edit");

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      throw new HttpError(400, "Invalid JSON payload.");
    }

    const fields = readHighlightFields(body, true);

    const { data: last } = await supabase.from("highlight_items").select("position").order("position", { ascending: false }).limit(1).maybeSingle();
    const position = (Number(last?.position) || 0) + 1;

    const { data: created, error } = await supabase
      .from("highlight_items")
      .insert({ kind: "photo", published: true, ...fields, position })
      .select("*")
      .single();

    if (error || !created) throw new HttpError(400, error?.message || "Failed to add the highlight.");

    await supabase.rpc("log_activity", { p_action: "Added a highlight", p_target: String(created.caption || created.kind) });

    revalidatePath("/");
    return rowToHighlight(created);
  });
}

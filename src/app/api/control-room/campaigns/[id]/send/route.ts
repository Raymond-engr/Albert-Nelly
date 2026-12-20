import { requireStaff, handle, HttpError } from "@/lib/control-room/server/guard";
import { rowToCampaign } from "@/lib/control-room/server/mappers";
import { dispatchCampaign, type CampaignRecord } from "@/lib/email-dispatch";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const { id } = await ctx.params;
    const { supabase } = await requireStaff("campaigns", "edit");

    let body: { audienceSize?: number; name?: string; subject?: string; body?: string; template?: string; audience?: string } = {};
    try {
      body = await req.json();
    } catch {
      // Body optional if campaign already drafted
    }

    const { data: campaign, error: fetchErr } = await supabase
      .from("campaigns")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !campaign) {
      throw new HttpError(404, "Campaign not found.");
    }

    if (campaign.status === "sent") {
      throw new HttpError(400, "Campaign has already been sent.");
    }

    if (campaign.status === "sending") {
      throw new HttpError(409, "Campaign is already being sent.");
    }

    const audienceTypes =
      typeof body.audience === "string" && body.audience.trim()
        ? body.audience.split(",").map((s) => s.trim()).filter(Boolean)
        : undefined;

    let result;
    try {
      result = await dispatchCampaign(supabase, campaign as CampaignRecord, {
        name: typeof body.name === "string" ? body.name.trim() : undefined,
        subject: typeof body.subject === "string" ? body.subject.trim() : undefined,
        body: typeof body.body === "string" ? body.body : undefined,
        template: typeof body.template === "string" ? body.template : undefined,
        audienceTypes,
        rollbackStatus: campaign.status === "scheduled" ? "scheduled" : "draft",
      });
    } catch (err) {
      throw new HttpError(500, err instanceof Error ? err.message : "Failed to send campaign.");
    }

    const campaignName =
      (typeof body.name === "string" && body.name.trim()) || campaign.name || "Untitled Campaign";

    await supabase.rpc("log_activity", {
      p_action: `Sent a campaign to ${result.targetCount} people`,
      p_target: campaignName,
    });

    return rowToCampaign(result.finalCampaign || campaign);
  });
}

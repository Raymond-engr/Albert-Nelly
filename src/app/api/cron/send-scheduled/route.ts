import { NextResponse } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { isCronAuthorized } from "@/lib/cron-auth";
import { dispatchCampaign, type CampaignRecord } from "@/lib/email-dispatch";
import { logger } from "@/lib/logger";

export async function GET(req: Request) {
  return handleCron(req);
}

export async function POST(req: Request) {
  return handleCron(req);
}

async function handleCron(req: Request) {
  if (!isCronAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, demo: true, processed: 0 });
  }

  const now = new Date().toISOString();

  const { data: scheduledCampaigns, error: fetchErr } = await admin
    .from("campaigns")
    .select("*")
    .eq("status", "scheduled")
    .lte("scheduled_for", now);

  if (fetchErr) {
    return NextResponse.json({ error: fetchErr.message }, { status: 500 });
  }

  if (!scheduledCampaigns || scheduledCampaigns.length === 0) {
    return NextResponse.json({ ok: true, processed: 0 });
  }

  let processedCount = 0;
  let failedCount = 0;

  for (const campaign of scheduledCampaigns) {
    try {
      await dispatchCampaign(admin, campaign as CampaignRecord, {
        rollbackStatus: "scheduled",
      });
      processedCount++;
    } catch (err) {
      failedCount++;
      logger.error(`[cron] Failed to dispatch scheduled campaign ${campaign.id}`, {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return NextResponse.json({ ok: failedCount === 0, processed: processedCount, failed: failedCount });
}

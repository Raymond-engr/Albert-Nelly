import type { SupabaseClient } from "@supabase/supabase-js";
import { renderCampaignEmail, renderWelcomeEmail, renderBirthdayEmail } from "@/emails";
import { sendBatch, type BatchEmailItem } from "@/lib/email";
import { getUnsubscribeUrl, getOneClickUnsubscribeUrl } from "@/lib/unsubscribe";
import { logger } from "@/lib/logger";

export const DEFAULT_AUDIENCE_TYPES = ["hire", "refer", "partner", "update"];

export interface CampaignRecord {
  id: string;
  name?: string | null;
  subject?: string | null;
  body?: string | null;
  template?: string | null;
  audience_types?: string[] | null;
  status?: string | null;
  [key: string]: unknown;
}

export interface DispatchCampaignOptions {
  /** Override fields (e.g. unsaved editor values passed on manual send). */
  name?: string;
  subject?: string;
  body?: string;
  template?: string;
  audienceTypes?: string[];
  /** Status to restore if recipient resolution or batch setup fails. */
  rollbackStatus: "draft" | "scheduled";
}

export interface DispatchCampaignResult {
  finalCampaign: CampaignRecord | null;
  targetCount: number;
  successCount: number;
  failureCount: number;
}

async function getBirthdayDiscount(db: SupabaseClient): Promise<number> {
  try {
    const query = db.from("settings").select("birthday_discount");
    if (query && typeof query.maybeSingle === "function") {
      const { data } = await query.maybeSingle();
      if (typeof data?.birthday_discount === "number") return data.birthday_discount;
    } else if (query && typeof query.single === "function") {
      const { data } = await query.single();
      if (typeof data?.birthday_discount === "number") return data.birthday_discount;
    }
  } catch {
    // Fall back to default discount if settings lookup is unavailable
  }
  return 10;
}

/**
 * Shared campaign delivery pipeline used by both manual Control Room sends
 * and the scheduled campaigns cron endpoint.
 */
export async function dispatchCampaign(
  db: SupabaseClient,
  campaign: CampaignRecord,
  options: DispatchCampaignOptions
): Promise<DispatchCampaignResult> {
  const id = campaign.id;
  const campaignName = options.name || campaign.name || "Untitled Campaign";
  const subject = options.subject || campaign.subject || "Announcement from Albert Nelly";
  const emailBody = options.body ?? campaign.body ?? "";
  const template = options.template || campaign.template || "promo";
  const audienceTypes = options.audienceTypes?.length
    ? options.audienceTypes
    : campaign.audience_types?.length
      ? campaign.audience_types
      : DEFAULT_AUDIENCE_TYPES;

  // 1. Resolve eligible, consented, non-archived, non-unsubscribed leads
  const { data: leads, error: leadsErr } = await db
    .from("leads")
    .select("id, name, email, type")
    .in("type", audienceTypes)
    .neq("status", "archived")
    .eq("consent", true)
    .is("unsubscribed_at", null);

  if (leadsErr) {
    throw new Error(`Could not resolve recipients: ${leadsErr.message}`);
  }

  // Deduplicate by lowercase email
  const uniqueLeadsMap = new Map<string, { id: string; name: string | null; email: string }>();
  for (const lead of leads || []) {
    if (lead.email) {
      const key = String(lead.email).toLowerCase();
      if (!uniqueLeadsMap.has(key)) {
        uniqueLeadsMap.set(key, lead);
      }
    }
  }
  const targetLeads = Array.from(uniqueLeadsMap.values());

  // 2. Mark campaign as sending (include latest edited fields if provided)
  const sendingPayload: Record<string, unknown> = { status: "sending" };
  if (options.name !== undefined) sendingPayload.name = campaignName;
  if (options.subject !== undefined) sendingPayload.subject = subject;
  if (options.body !== undefined) sendingPayload.body = emailBody;
  if (options.template !== undefined) sendingPayload.template = template;
  if (options.audienceTypes !== undefined) sendingPayload.audience_types = audienceTypes;

  await db.from("campaigns").update(sendingPayload).eq("id", id);

  try {
    const sentAt = new Date().toISOString();

    if (targetLeads.length === 0) {
      const { data: updatedEmpty } = await db
        .from("campaigns")
        .update({
          status: "sent",
          sent_at: sentAt,
          scheduled_for: null,
        })
        .eq("id", id)
        .select("*")
        .single();

      return {
        finalCampaign: (updatedEmpty as CampaignRecord) || { ...campaign, status: "sent", sent_at: sentAt, scheduled_for: null },
        targetCount: 0,
        successCount: 0,
        failureCount: 0,
      };
    }

    // 3. Upsert campaign_recipients rows
    const recipientRowsToInsert = targetLeads.map((l) => ({
      campaign_id: id,
      lead_id: l.id,
    }));

    const { data: insertedRecipients, error: recipientInsertErr } = await db
      .from("campaign_recipients")
      .upsert(recipientRowsToInsert, { onConflict: "campaign_id,lead_id" })
      .select("id, lead_id");

    if (recipientInsertErr || !insertedRecipients) {
      throw new Error(`Could not initialize recipients: ${recipientInsertErr?.message || "Unknown error"}`);
    }

    const recipientIdMap = new Map<string, string>();
    for (const r of insertedRecipients) {
      recipientIdMap.set(r.lead_id, r.id);
    }

    // Read configured birthday discount once when rendering birthday template
    const birthdayDiscount = template === "birthday" ? await getBirthdayDiscount(db) : 10;

    // 4. Render messages and prepare batch payload
    const batchItems: BatchEmailItem[] = [];
    const leadRecipientPairs: Array<{ recipientId: string; leadId: string }> = [];

    for (const lead of targetLeads) {
      const recipientId = recipientIdMap.get(lead.id) || lead.id;
      const unsubscribeUrl = getUnsubscribeUrl(lead.id);
      const listUnsubscribeUrl = getOneClickUnsubscribeUrl(lead.id);

      let renderedHtml = "";
      let renderedText = "";

      if (template === "welcome") {
        const res = await renderWelcomeEmail({ name: lead.name || "Friend", unsubscribeUrl });
        renderedHtml = res.html;
        renderedText = res.text;
      } else if (template === "birthday") {
        const res = await renderBirthdayEmail({
          name: lead.name || "Friend",
          discount: birthdayDiscount,
          unsubscribeUrl,
        });
        renderedHtml = res.html;
        renderedText = res.text;
      } else {
        const res = await renderCampaignEmail({
          headline: subject,
          body: emailBody,
          unsubscribeUrl,
        });
        renderedHtml = res.html;
        renderedText = res.text;
      }

      batchItems.push({
        to: lead.email,
        subject,
        html: renderedHtml,
        text: renderedText,
        unsubscribeUrl,
        listUnsubscribeUrl,
        tags: [
          { name: "campaign_id", value: id },
          { name: "recipient_id", value: recipientId },
        ],
      });

      leadRecipientPairs.push({ recipientId, leadId: lead.id });
    }

    // 5. Dispatch batch through email provider
    const batchResult = await sendBatch(batchItems);

    if (batchResult.failureCount > 0) {
      logger.error("[email-dispatch] Some campaign emails failed to send", {
        campaignId: id,
        successCount: batchResult.successCount,
        failureCount: batchResult.failureCount,
      });
    }

    // 6. Save provider IDs for successful sends
    for (let i = 0; i < batchResult.results.length; i++) {
      const res = batchResult.results[i];
      const pair = leadRecipientPairs[i];
      if (res?.id && !res.error && pair) {
        await db
          .from("campaign_recipients")
          .update({ provider_id: res.id })
          .eq("id", pair.recipientId);
      }
    }

    // 7. Finalize campaign as sent
    const finalizeQuery = db
      .from("campaigns")
      .update({
        status: "sent",
        sent_at: sentAt,
        scheduled_for: null,
      })
      .eq("id", id);

    let finalCampaign: CampaignRecord | null = null;
    if (typeof finalizeQuery.select === "function") {
      const { data: updated, error: finalErr } = await finalizeQuery.select("*").single();
      if (finalErr) {
        throw new Error(`Failed to finalize campaign status: ${finalErr.message}`);
      }
      finalCampaign = (updated as CampaignRecord) || null;
    } else {
      await finalizeQuery;
    }

    return {
      finalCampaign,
      targetCount: targetLeads.length,
      successCount: batchResult.successCount,
      failureCount: batchResult.failureCount,
    };
  } catch (err) {
    // Roll back campaign status so it is not stuck in "sending"
    await db
      .from("campaigns")
      .update({ status: options.rollbackStatus })
      .eq("id", id);
    throw err;
  }
}

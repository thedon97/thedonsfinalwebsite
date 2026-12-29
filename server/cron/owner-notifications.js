const {timingSafeEqual} = require("node:crypto");
const {query} = require("../_db");
const {getLead, logEmailAttempt} = require("../_lead-store");
const {businessEmail, requestSubject, sendBusinessEmail} = require("../_email-service");
const {bearerToken, sendJson} = require("../_http");

// Only new, explicitly queued owner failures are eligible. No historical scan or customer sends.
async function drain() {
  const {rows} = await query(`
    WITH due AS (
      SELECT lead_id FROM lead_owner_retries WHERE sent_at IS NULL AND retry_at <= now()
      ORDER BY retry_at LIMIT 4 FOR UPDATE SKIP LOCKED
    )
    UPDATE lead_owner_retries r SET retry_at=now()+interval '1 day', attempts=attempts+1
    FROM due WHERE r.lead_id=due.lead_id RETURNING r.lead_id, r.attempts`);
  let failed = 0;
  for (const row of rows) {
    try {
      const lead = await getLead(row.lead_id);
      if (!lead) throw Error("Lead unavailable");
      if (lead.businessEmailStatus !== "sent") {
        const payload = {...lead.payload, ownerSubmittedAt:lead.createdAt, notificationKey:"owner-retry-"+lead.publicId};
        const result = await sendBusinessEmail(payload);
        await logEmailAttempt(lead.id, {kind:"business",recipient:businessEmail(),
          subject:requestSubject(payload),status:result.ok?"sent":"failed",
          providerId:result.id,error:result.ok?"":"Owner delivery retry failed"});
        if (!result.ok) throw Error("Retry failed");
      }
      await query(`WITH delivered AS (
        UPDATE lead_owner_retries SET sent_at=now() WHERE lead_id=$1 RETURNING lead_id
      ) UPDATE lead_submissions SET business_email_status='sent',
        status=CASE WHEN status='email_failed' AND customer_email_status IN ('sent','skipped')
        THEN 'emailed' ELSE status END, updated_at=now()
        WHERE id IN (SELECT lead_id FROM delivered)`,[row.lead_id]);
    } catch {
      failed++;
      console.error("Owner retry remains pending", {leadId: row.lead_id, attempt: row.attempts});
    }
  }
  return {processed:rows.length, failed};
}
module.exports = async function handler(req,res) {
  const auth = Buffer.from(bearerToken(req)), secret = Buffer.from(process.env.CRON_SECRET || "");
  if (req.method !== "GET" || !secret.length || secret.length !== auth.length || !timingSafeEqual(secret,auth))
    return sendJson(res,403,{ok:false});
  try {
    await require("../_lead-store").ensureLeadSchema();
    const result = await drain();
    sendJson(res,result.failed?503:200,{ok:!result.failed,...result});
  } catch {
    console.error("Owner retry queue unavailable");
    sendJson(res,503,{ok:false});
  }
};

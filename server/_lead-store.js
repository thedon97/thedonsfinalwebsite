const crypto = require("crypto");
const { sanitize: sanitizeAttribution } = require("../public/traffic-attribution");
const { databaseConfigured, query } = require("./_db");

let leadSchemaPromise;

function configured() {
  return databaseConfigured();
}

async function ensureLeadSchema() {
  if (!configured()) return false;
  if (!leadSchemaPromise) {
    leadSchemaPromise = query(`
      CREATE TABLE IF NOT EXISTS lead_submissions (
        id BIGSERIAL PRIMARY KEY,
        public_id TEXT NOT NULL UNIQUE,
        lead_type TEXT NOT NULL,
        source TEXT,
        customer JSONB NOT NULL DEFAULT '{}'::jsonb,
        jewelry JSONB NOT NULL DEFAULT '{}'::jsonb,
        checkout JSONB NOT NULL DEFAULT '{}'::jsonb,
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        status TEXT NOT NULL DEFAULT 'pending',
        business_email_status TEXT NOT NULL DEFAULT 'pending',
        customer_email_status TEXT NOT NULL DEFAULT 'pending',
        last_error TEXT,
        stripe_status TEXT,
        stripe_session_id TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE lead_submissions ADD COLUMN IF NOT EXISTS request_key TEXT;
      ALTER TABLE lead_submissions ADD COLUMN IF NOT EXISTS request_hash TEXT;
      ALTER TABLE lead_submissions ADD COLUMN IF NOT EXISTS lifecycle_status TEXT NOT NULL DEFAULT 'new_lead';
      CREATE UNIQUE INDEX IF NOT EXISTS lead_submissions_request_key_idx ON lead_submissions(request_key) WHERE request_key IS NOT NULL;
      CREATE TABLE IF NOT EXISTS lead_stripe_events(event_id TEXT PRIMARY KEY, received_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
      CREATE INDEX IF NOT EXISTS lead_submissions_created_at_idx ON lead_submissions(created_at DESC);
      CREATE INDEX IF NOT EXISTS lead_submissions_status_idx ON lead_submissions(status, business_email_status, customer_email_status);
      CREATE INDEX IF NOT EXISTS lead_submissions_stripe_idx ON lead_submissions(stripe_session_id) WHERE stripe_session_id IS NOT NULL;

      CREATE TABLE IF NOT EXISTS lead_owner_retries (
        lead_id BIGINT PRIMARY KEY REFERENCES lead_submissions(id),
        retry_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        attempts INTEGER NOT NULL DEFAULT 0,
        sent_at TIMESTAMPTZ
      );
      CREATE TABLE IF NOT EXISTS lead_email_attempts (
        id BIGSERIAL PRIMARY KEY,
        lead_id BIGINT NOT NULL REFERENCES lead_submissions(id) ON DELETE CASCADE,
        kind TEXT NOT NULL,
        provider TEXT NOT NULL DEFAULT 'resend',
        recipient TEXT,
        subject TEXT,
        status TEXT NOT NULL,
        provider_id TEXT,
        error TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS lead_email_attempts_lead_idx ON lead_email_attempts(lead_id, created_at DESC);
    `).then(() => true).catch((error) => {
      leadSchemaPromise = null;
      throw error;
    });
  }
  return leadSchemaPromise;
}

function leadType(payload = {}) {
  return String(payload.type || payload.jewelry?.requestType || payload.checkout?.event || "Website Request").slice(0, 180);
}

function normalizePayload(payload = {}) {
  return {
    ...payload,
    attribution: sanitizeAttribution(payload.attribution),
    customer: payload.customer && typeof payload.customer === "object" ? payload.customer : {},
    jewelry: payload.jewelry && typeof payload.jewelry === "object" ? payload.jewelry : {},
    checkout: payload.checkout && typeof payload.checkout === "object" ? payload.checkout : {},
  };
}

async function createLead(payload = {}) {
  await ensureLeadSchema();
  const normalized = normalizePayload(payload);
  const publicId = crypto.randomUUID();
  const result = await query(`
    INSERT INTO lead_submissions (
      public_id, lead_type, source, customer, jewelry, checkout, payload,
      status, stripe_status, stripe_session_id
    )
    VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,'pending',$8,$9)
    RETURNING *
  `, [
    publicId,
    leadType(normalized),
    String(normalized.source || ""),
    JSON.stringify(normalized.customer),
    JSON.stringify(normalized.jewelry),
    JSON.stringify(normalized.checkout),
    JSON.stringify(normalized),
    normalized.checkout?.status || normalized.stripe?.status || null,
    normalized.checkout?.sessionId || normalized.checkout?.stripeSessionId || normalized.stripeSessionId || null,
  ]);
  return rowToLead(result.rows[0]);
}

function rowToLead(row) {
  if (!row) return null;
  return {
    id: row.id,
    publicId: row.public_id,
    type: row.lead_type,
    source: row.source,
    customer: row.customer || {},
    jewelry: row.jewelry || {},
    checkout: row.checkout || {},
    payload: row.payload || {},
    status: row.status,
    lifecycleStatus:row.lifecycle_status,
    businessEmailStatus: row.business_email_status,
    customerEmailStatus: row.customer_email_status,
    lastError: row.last_error,
    stripeStatus: row.stripe_status,
    stripeSessionId: row.stripe_session_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getLead(id) {
  await ensureLeadSchema();
  const result = await query("SELECT * FROM lead_submissions WHERE id=$1 OR public_id=$2 LIMIT 1", [
    Number(id) || 0,
    String(id || ""),
  ]);
  return rowToLead(result.rows[0]);
}

async function listLeads({ limit = 50, status = "", search="", lifecycle="" } = {}) {
  await ensureLeadSchema();
  const values = [Math.min(200, Math.max(1, Number(limit) || 50))];
  const where = [];
  if (status) {
    values.push(status);
    where.push(`status=$${values.length}`);
  }
  if(search){values.push("%"+String(search).slice(0,120)+"%");where.push(`(customer->>'email' ILIKE $${values.length} OR customer->>'name' ILIKE $${values.length} OR public_id ILIKE $${values.length})`);}
  if(lifecycle){values.push(lifecycle);where.push(`lifecycle_status=$${values.length}`);}
  const result = await query(`
    SELECT *
    FROM lead_submissions
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY created_at DESC
    LIMIT $1
  `, values);
  return result.rows.map(rowToLead);
}

async function logEmailAttempt(leadId, { kind, recipient, subject, status, providerId = "", error = "" }) {
  await ensureLeadSchema();
  await query(`
    INSERT INTO lead_email_attempts (lead_id, kind, recipient, subject, status, provider_id, error)
    VALUES ($1,$2,$3,$4,$5,$6,$7)
  `, [leadId, kind, recipient || "", subject || "", status, providerId || "", error || ""]);
}

async function updateLeadEmailStatus(leadId, updates = {}) {
  await ensureLeadSchema();
  const business = updates.businessEmailStatus;
  const customer = updates.customerEmailStatus;
  const status = updates.status;
  const error = updates.lastError || "";
  const result = await query(`
    WITH updated AS (UPDATE lead_submissions
    SET
      business_email_status=COALESCE($2, business_email_status),
      customer_email_status=COALESCE($3, customer_email_status),
      status=COALESCE($4, status),
      last_error=NULLIF($5, ''),
      updated_at=NOW()
    WHERE id=$1
    RETURNING *), queued AS (
    INSERT INTO lead_owner_retries(lead_id) SELECT id FROM updated WHERE $2 = 'failed'
    ON CONFLICT(lead_id) DO UPDATE SET sent_at=NULL, retry_at=now()
  ) SELECT * FROM updated
  `, [leadId, business || null, customer || null, status || null, error]);
  return rowToLead(result.rows[0]);
}

async function updateStripeStatus(sessionId, status, payload = {}) {
  await ensureLeadSchema();
  const result = await query(`
    UPDATE lead_submissions
    SET stripe_status=$2, payload=payload || $3::jsonb, updated_at=NOW()
    WHERE stripe_session_id=$1
    RETURNING *
  `, [sessionId, status, JSON.stringify({ stripeWebhook: payload })]);
  return rowToLead(result.rows[0]);
}

async function updateLeadCheckout(leadId, checkout = {}, payloadPatch = {}) {
  await ensureLeadSchema();
  const result = await query(`
    UPDATE lead_submissions
    SET
      checkout=CASE WHEN lifecycle_status='payment_completed' THEN $2::jsonb || checkout ELSE checkout || $2::jsonb END,
      payload=CASE WHEN lifecycle_status='payment_completed' THEN payload || ($3::jsonb - 'checkout') ELSE payload || $3::jsonb END,
      stripe_status=CASE WHEN lifecycle_status='payment_completed' THEN stripe_status ELSE COALESCE($4, stripe_status) END,
      stripe_session_id=COALESCE($5, stripe_session_id),
      lifecycle_status=CASE WHEN $5 IS NOT NULL AND lifecycle_status='new_lead' THEN 'checkout_started' ELSE lifecycle_status END,
      updated_at=NOW()
    WHERE id=$1
    RETURNING *
  `, [
    leadId,
    JSON.stringify(checkout || {}),
    JSON.stringify(payloadPatch || {}),
    checkout.status || null,
    checkout.sessionId || checkout.stripeSessionId || null,
  ]);
  return rowToLead(result.rows[0]);
}

async function listEmailAttempts(leadId) {
  await ensureLeadSchema();
  const result = await query(`
    SELECT * FROM lead_email_attempts
    WHERE lead_id=$1
    ORDER BY created_at DESC
    LIMIT 20
  `, [leadId]);
  return result.rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    provider: row.provider,
    recipient: row.recipient,
    subject: row.subject,
    status: row.status,
    providerId: row.provider_id,
    error: row.error,
    createdAt: row.created_at,
  }));
}

module.exports = {
  configured,
  createLead,
  ensureLeadSchema,
  getLead,
  listEmailAttempts,
  listLeads,
  logEmailAttempt,
  updateLeadCheckout,
  updateLeadEmailStatus,
  updateStripeStatus,
};

async function checkoutLead(payload,key,hash){await ensureLeadSchema();const result=await query(`INSERT INTO lead_submissions(public_id,lead_type,source,customer,jewelry,checkout,payload,status,request_key,request_hash,lifecycle_status) VALUES($1,$2,$3,$4::jsonb,$5::jsonb,$6::jsonb,$7::jsonb,'pending',$8,$9,'checkout_started') ON CONFLICT(request_key) WHERE request_key IS NOT NULL DO UPDATE SET request_key=EXCLUDED.request_key,lifecycle_status=CASE WHEN lead_submissions.request_hash=EXCLUDED.request_hash AND lead_submissions.lifecycle_status='new_lead' THEN 'checkout_started' ELSE lead_submissions.lifecycle_status END RETURNING *`,[crypto.randomUUID(),leadType(payload),payload.source,JSON.stringify(payload.customer),JSON.stringify(payload.jewelry),JSON.stringify(payload.checkout),JSON.stringify(payload),key,hash]);const row=result.rows[0];if(row.request_hash!==hash)throw Object.assign(Error('Checkout changed. Please start a new checkout.'),{code:'CHECKOUT_CHANGED'});return rowToLead(row);}
async function applyStripeEvent(event,session){await ensureLeadSchema();const paid=session.payment_status==='paid';const lifecycle=paid?'payment_completed':event.type==='checkout.session.expired'?'checkout_abandoned':event.type==='checkout.session.async_payment_failed'?'follow_up_required':'checkout_started';const result=await query(`WITH accepted AS(INSERT INTO lead_stripe_events(event_id) SELECT $1 WHERE EXISTS(SELECT 1 FROM lead_submissions WHERE stripe_session_id=$2 OR public_id=$6) ON CONFLICT DO NOTHING RETURNING event_id) UPDATE lead_submissions SET stripe_status=CASE WHEN lifecycle_status='payment_completed' THEN stripe_status ELSE $3 END,lifecycle_status=CASE WHEN lifecycle_status='payment_completed' THEN lifecycle_status ELSE $4 END,checkout=CASE WHEN lifecycle_status='payment_completed' THEN checkout ELSE checkout||$5::jsonb END,updated_at=NOW() WHERE (stripe_session_id=$2 OR public_id=$6) AND EXISTS(SELECT 1 FROM accepted) RETURNING *`,[event.id,session.id,event.type,lifecycle,JSON.stringify({paymentStatus:session.payment_status,status:session.status,event:event.type}),session.metadata?.lead_id||'']);if(!result.rows[0]){const existing=await query('SELECT * FROM lead_submissions WHERE stripe_session_id=$1 OR public_id=$2 LIMIT 1',[session.id,session.metadata?.lead_id||'']);if(!existing.rows.length){const error=new Error('Payment event has no matching persisted checkout lead; recovery required.');error.code='LEAD_NOT_FOUND';throw error;}if(paid && existing.rows[0].payload?.paymentNotificationSent!==true)return rowToLead(existing.rows[0]);}return rowToLead(result.rows[0]);}
module.exports.checkoutLead=checkoutLead;module.exports.applyStripeEvent=applyStripeEvent;

const LIFECYCLES=['new_lead','checkout_started','checkout_abandoned','follow_up_required','contacted','awaiting_response','quote_requested','payment_completed','converted_customer','closed'];
async function setLifecycle(id,status,notes){if(!LIFECYCLES.includes(status)||status==='payment_completed')throw Error('Invalid manual lifecycle status; payment completion requires Stripe verification');await ensureLeadSchema();const r=await query(`UPDATE lead_submissions SET lifecycle_status=$2,payload=payload||$3::jsonb,updated_at=NOW() WHERE public_id=$1 RETURNING *`,[String(id),status,JSON.stringify({internalNotes:String(notes||'').slice(0,4000)})]);return rowToLead(r.rows[0]);}module.exports.setLifecycle=setLifecycle;

async function markPaymentNotified(id){await query("UPDATE lead_submissions SET payload=payload||'{\"paymentNotificationSent\":true}'::jsonb WHERE id=$1",[id]);}module.exports.markPaymentNotified=markPaymentNotified;

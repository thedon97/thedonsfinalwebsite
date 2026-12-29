const { sanitize: sanitizeAttribution } = require("../public/traffic-attribution");
const { readJson, sendJson } = require("./_http");
const {
  businessEmail,
  requestSubject,
  resendConfigured,
  sendBusinessEmail,
  sendCustomerConfirmation,
} = require("./_email-service");
const {
  configured: leadDatabaseConfigured,
  createLead,
  logEmailAttempt,
  updateLeadEmailStatus,
} = require("./_lead-store");

async function sendAndLog(lead, payload, kind) {
  if(payload.notificationKey?.startsWith("checkout-")&&lead[kind==="business"?"businessEmailStatus":"customerEmailStatus"]==="sent")return {ok:true,skipped:true,message:"Already notified."};
  const recipient = kind === "business" ? businessEmail() : payload.customer?.email;
  const subject = kind === "business" ? requestSubject(payload) : `Customer confirmation: ${requestSubject(payload)}`;
  const result = kind === "business"
    ? await sendBusinessEmail(payload)
    : await sendCustomerConfirmation(payload);
  if (lead.id) await logEmailAttempt(lead.id, {
    kind,
    recipient,
    subject,
    status: result.ok ? (result.skipped ? "skipped" : "sent") : "failed",
    providerId: result.id || "",
    error: result.ok ? "" : result.message,
  }).catch(() => console.warn("Email audit write unavailable"));
  return result;
}

async function processLeadEmails(lead, payload) {
  let businessResult;
  let customerResult;
  try {
    businessResult = await sendAndLog(lead, payload, "business");
  } catch (error) {
    businessResult = { ok: false, message: error.message || "Business email failed." };
    await logEmailAttempt(lead.id, {
      kind: "business",
      recipient: businessEmail(),
      subject: requestSubject(payload),
      status: "failed",
      error: businessResult.message,
    }).catch(() => {});
  }

  try {
    customerResult = await sendAndLog(lead, payload, "customer");
  } catch (error) {
    customerResult = { ok: false, message: error.message || "Customer confirmation failed." };
    await logEmailAttempt(lead.id, {
      kind: "customer",
      recipient: payload.customer?.email || "",
      subject: `Customer confirmation: ${requestSubject(payload)}`,
      status: "failed",
      error: customerResult.message,
    }).catch(() => {});
  }

  const businessOk = Boolean(businessResult?.ok);
  const customerOk = Boolean(customerResult?.ok);
  const status = businessOk && customerOk ? "emailed" : "email_failed";
  const lastError = [businessOk ? "" : businessResult?.message, customerOk ? "" : customerResult?.message].filter(Boolean).join(" | ");
  const updated = await updateLeadEmailStatus(lead.id, {
    businessEmailStatus: businessOk ? "sent" : "failed",
    customerEmailStatus: customerOk ? (customerResult?.skipped ? "skipped" : "sent") : "failed",
    status,
    lastError,
  }).catch(() => { console.warn("Email status write unavailable"); return lead; });
  return { lead: updated, businessResult, customerResult };
}


async function processCheckoutContactEmail(lead,payload){
  let result;
  try{result=await sendAndLog(lead,payload,'business');}
  catch{result={ok:false,message:'Internal checkout email failed.'};if (lead.id) await logEmailAttempt(lead.id,{kind:'business',recipient:businessEmail(),subject:requestSubject(payload),status:'failed',error:result.message}).catch(()=>{});}
  if (lead.id) await updateLeadEmailStatus(lead.id,{businessEmailStatus:result.ok?'sent':'failed',customerEmailStatus:lead.customerEmailStatus||'pending',status:result.ok?'pending':'email_failed',lastError:result.ok?'':result.message}).catch(() => console.warn('Checkout email status write unavailable'));
  return result;
}

async function processFallbackEmails(payload, checkout = false) {
  const businessResult = await sendBusinessEmail(payload).catch(() => ({ok:false}));
  const customerResult = businessResult.ok || checkout
    ? await sendCustomerConfirmation(payload).catch(() => ({ok:false}))
    : {ok:false, skipped:true};
  return { businessResult, customerResult };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { ok: false, message: "Method not allowed." });
    return;
  }

  try {
    const payload = await readJson(req);
    payload.attribution = sanitizeAttribution(payload.attribution);
    delete payload.notificationKey;
    delete payload.ownerSubmittedAt;
    let lead;
    if (leadDatabaseConfigured()) {
      try { lead = await createLead(payload); }
      catch { console.warn("Lead write unavailable; attempting owner delivery"); }
    }
    if (!lead) {
      const result = resendConfigured() ? await processFallbackEmails(payload) : null;
      const accepted = Boolean(result?.businessResult?.ok);
      if (!accepted) console.error("Lead could not be saved or emailed");
      sendJson(res, accepted ? 200 : 503, {
        ok: accepted, saved:false, emailed:accepted,
        message: accepted ? "Request received." : "We couldn't receive your request. Please try again or call (484) 761-2008."
      });
      return;
    }
    const result = await processLeadEmails(lead, payload);
    const ok = result.businessResult?.ok && result.customerResult?.ok;
    sendJson(res, ok ? 200 : 202, {
      ok:true,
      saved:true,
      notificationOk:Boolean(ok),
      emailed:Boolean(result.businessResult?.ok),
      leadId: result.lead.publicId,
      message: ok
        ? "Request saved and email notifications sent."
        : "Your request was received.",
      emailConfigured: resendConfigured(),
      databaseConfigured: true,
      businessEmailStatus: result.lead.businessEmailStatus,
      customerEmailStatus: result.lead.customerEmailStatus,

    });
  } catch (error) {
    sendJson(res, 500, {
      ok: false,
      message: "Request could not be saved or emailed.",
      emailConfigured: resendConfigured(),
      databaseConfigured: leadDatabaseConfigured(),
    });
  }
};

module.exports._test = { processFallbackEmails, processLeadEmails, processCheckoutContactEmail };

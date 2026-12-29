const Stripe = require("stripe");
const {applyStripeEvent,markPaymentNotified}=require("./_lead-store");
const { sendJson } = require("./_http");
const { createLead, updateStripeStatus, configured } = require("./_lead-store");
const { processFallbackEmails, processLeadEmails } = require("./send-request")._test;

function stripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Missing server environment variable: STRIPE_SECRET_KEY");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

async function readRaw(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

function eventPayload(event, session) {
  const statusByType = {
    "checkout.session.completed": "completed",
    "checkout.session.async_payment_failed": "failed",
    "checkout.session.expired": "expired",
  };
  const metadata = session.metadata || {};
  const customFields = Object.fromEntries((session.custom_fields || [])
    .map((field) => [field.key, field.text?.value || field.dropdown?.value || field.numeric?.value || ""])
    .filter(([key, value]) => key && value));
  const address = session.customer_details?.address || session.shipping_details?.address || {};
  const shippingAddress = session.shipping_details?.address || {};
  const billingAddress = session.customer_details?.address || {};
  const fullName = session.customer_details?.name || [customFields.first_name, customFields.last_name].filter(Boolean).join(" ");
  const selectedOptions = metadata.selected_options || metadata.selections || "";
  return {
    type: `Stripe ${statusByType[event.type] || event.type}`,
    source: "Stripe webhook",
    customer: {
      fullName: fullName || metadata.customer_name || "",
      firstName: customFields.first_name || "",
      lastName: customFields.last_name || "",
      email: session.customer_details?.email || session.customer_email || "",
      phone: session.customer_details?.phone || metadata.customer_phone || "",
      addressLine1: address.line1 || "",
      addressLine2: address.line2 || "",
      city: address.city || "",
      state: address.state || "",
      postalCode: address.postal_code || "",
      country: address.country || "",
      shippingName: session.shipping_details?.name || "",
      shippingAddress: [shippingAddress.line1, shippingAddress.line2, shippingAddress.city, shippingAddress.state, shippingAddress.postal_code, shippingAddress.country].filter(Boolean).join(", "),
      billingAddress: [billingAddress.line1, billingAddress.line2, billingAddress.city, billingAddress.state, billingAddress.postal_code, billingAddress.country].filter(Boolean).join(", "),
    },
    jewelry: {
      requestType: `Stripe ${statusByType[event.type] || event.type}`,
      productName: metadata.product_name || metadata.product_id || metadata.diamond_id || "Stripe Checkout",
      productCategory: metadata.category || metadata.product_source || "Checkout",
      budget: session.amount_total ? `$${Math.round(session.amount_total / 100).toLocaleString("en-US")}` : "",
      selectedOptions,
      productId: metadata.product_id || "",
      diamondId: metadata.diamond_id || "",
      stockNumber: metadata.stock_number || "",
      reportNumber: metadata.report_number || "",
      notes: [
        `Stripe session ${session.id} status ${session.payment_status || session.status || statusByType[event.type]}.`,
        selectedOptions ? `Selected website options: ${selectedOptions}` : "",
        customFields.offer_code ? `Customer-entered offer code: ${customFields.offer_code}. Team verification required before any credit or discount is issued.` : "",
      ].filter(Boolean).join("\n"),
    },
    checkout: {
      event: event.type,
      status: statusByType[event.type] || session.status || "",
      sessionId: session.id,
      paymentStatus: session.payment_status || "",
      amountTotal: session.amount_total || "",
      currency: session.currency || "",
      customerEmail: session.customer_details?.email || session.customer_email || "",
      customerPhone: session.customer_details?.phone || "",
      paymentMethodTypes: (session.payment_method_types || []).join(", "),
      selectedOptions,
      metadata,
    },
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    sendJson(res, 405, { ok: false, message: "Method not allowed." });
    return;
  }
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    sendJson(res, 503, { ok: false, message: "Stripe webhook is not configured." });
    return;
  }
  const signature = req.headers["stripe-signature"];
  if (!signature) {
    sendJson(res, 400, { ok: false, message: "Missing Stripe signature." });
    return;
  }
  try {
    const raw = await readRaw(req);
    const event = stripeClient().webhooks.constructEvent(raw, signature, secret);
    if (!["checkout.session.completed", "checkout.session.async_payment_failed", "checkout.session.async_payment_succeeded", "checkout.session.expired"].includes(event.type)) {
      sendJson(res, 200, { ok: true, ignored: true });
      return;
    }
    const session = event.data?.object || {};
    const payload = eventPayload(event, session);
    payload.ownerSubmittedAt = event.created ? event.created * 1000 : undefined;
    // Expiration and failed asynchronous payments are owner-only events.
    if (session.payment_status !== "paid" &&
        ["checkout.session.expired", "checkout.session.async_payment_failed"].includes(event.type)) {
      payload.notificationKey = event.type + "-" + session.id;

      const notice = await require("./_email-service").sendBusinessEmail(payload).catch(() => null);
      if (!notice?.ok) {
        console.error("Stripe owner notification requires retry", {event:event.type});
        sendJson(res,503,{ok:false,message:"Notification retry required."});
        return;
      }
    }
    // Only a verified Stripe event can enter this path. Offline sessions have no lead row.
    if (/^offline-[a-f0-9]{64}$/.test(session.metadata?.lead_id || "")) {
      if (session.payment_status === "paid") {
        payload.notificationKey = "payment-" + session.id;
        const delivery = await processFallbackEmails(payload).catch(() => null);
        if (!delivery?.businessResult?.ok || !delivery.customerResult?.ok) {
          sendJson(res,503,{ok:false,message:"Payment notification retry required."});
          return;
        }
      }
      sendJson(res,200,{ok:true});
      return;
    }
    if(!configured()){sendJson(res,503,{ok:false,message:'Payment event persistence unavailable; retry required.'});return;}
    const lead=await applyStripeEvent(event,session);
    // Signed events update the original lead; replays never create another lead or notification.
    if(lead&&session.payment_status==="paid"){payload.notificationKey=`payment-${session.id}`;const result=await processLeadEmails(lead,payload);if(result.businessResult?.ok===false||result.customerResult?.ok===false){sendJson(res,503,{ok:false,message:"Payment saved; notification retry required."});return;}await markPaymentNotified(lead.id);}
    const result={lead:lead||{}};
    sendJson(res, 200, { ok: true, leadId: result.lead.publicId, status: result.lead.status });
  } catch (error) {
    sendJson(res, error.code==="LEAD_NOT_FOUND"?503:400, { ok: false, message: error.code==="LEAD_NOT_FOUND"?"Payment event persistence requires recovery; retry required.":"Stripe webhook could not be verified or processed." });
  }
};

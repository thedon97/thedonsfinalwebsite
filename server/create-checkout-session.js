const Stripe = require("stripe");
const contactRules=require("./_checkout-contact");
const {checkoutLead}=require("./_lead-store");
const { readJson, sendJson } = require("./_http");
const { getProduct } = require("./_product-store");
const { loadFeed: fetchFeed } = require("./_diamond-utils");
const { fetchVendor } = require("./_live-inventory-utils");
const { getInventoryCache, setInventoryCache } = require("./_inventory-cache");
const tennisBuilder = require("./_tennis-builder");
const { configured: leadDatabaseConfigured, createLead, updateLeadCheckout } = require("./_lead-store");
const { processFallbackEmails, processLeadEmails, processCheckoutContactEmail } = require("./send-request")._test;

const STRIPE_PAYMENT_LINK = process.env.STRIPE_PAYMENT_LINK || "https://buy.stripe.com/14A5kEeX9aYgfrKfCw5kk00";
const PROMOTION_CODE = "THEDON15";
const PROMOTION_COUPON_ID = "the-don-15-percent";

const CHECKOUT_BRANDING = {
  display_name: "The Don Jewelers & Jewelry",
  background_color: "#0b0a08",
  button_color: "#c9a24f",
  border_style: "rectangular",
  font_family: "lora",
};

function stripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Missing server environment variable: STRIPE_SECRET_KEY");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

async function ensurePromotionCode(stripe) {
  const existing = await stripe.promotionCodes.list({ code: PROMOTION_CODE, active: true, limit: 1 });
  if (existing.data?.length) return existing.data[0];
  let coupon;
  try {
    coupon = await stripe.coupons.retrieve(PROMOTION_COUPON_ID);
  } catch (error) {
    if (error?.statusCode !== 404 && error?.code !== "resource_missing") throw error;
    coupon = await stripe.coupons.create({ id: PROMOTION_COUPON_ID, name: "The Don 15% Off", percent_off: 15, duration: "once", metadata: { website_promotion: PROMOTION_CODE } });
  }
  try {
    return await stripe.promotionCodes.create({ code: PROMOTION_CODE, promotion: { type: "coupon", coupon: coupon.id }, metadata: { website_promotion: PROMOTION_CODE } });
  } catch (error) {
    if (!/promotion/i.test(String(error?.message || ""))) throw error;
    return stripe.promotionCodes.create({ code: PROMOTION_CODE, coupon: coupon.id, metadata: { website_promotion: PROMOTION_CODE } });
  }
}

function numericPrice(value) {
  const number = Number(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function safeMetadataValue(value, max = 450) {
  return String(value == null ? "" : value).slice(0, max);
}

function readableSelections(selections = {}) {
  if (!selections || typeof selections !== "object") return "";
  return Object.entries(selections)
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== "")
    .map(([key, value]) => `${key}: ${value}`)
    .join(" | ");
}

function manualSelectedPrice(product, selections = {}) {
  const metadata = product.metadata || product;
  for (const [label, values] of metadata.fields || []) {
    const allowed = values.map((value) => Array.isArray(value) ? value[0] : value);
    if (selections[label] != null && !allowed.includes(selections[label])) {
      throw new Error(`Invalid ${label} selection.`);
    }
  }
  if (/natural/i.test(String(selections["Diamond Type"] || ""))) {
    throw new Error("Natural diamonds require a confirmed quote before payment.");
  }
  const estimate = Number(metadata.estimate ?? product.price ?? 0);
  if (!estimate) return product.priceCents || null;
  let price = estimate;
  for (const [label, values] of metadata.fields || []) {
    if (!Array.isArray(values) || !values.length || !values.every(Array.isArray)) continue;
    const selected = selections[label];
    const found = values.find(([name]) => name === selected);
    if (found) price = Number(found[1]) + (estimate - Number(values[0][1]));
    break;
  }
  price += Number((metadata.metalSurcharges || {})[selections.Metal] || 0);
  return Math.round(price * 100);
}



async function savedProductLine(body) {
  if (/^TD-(ND|LG)-/.test(body.productId)) {
    const item = require("./data/diamond-wholesale-checkout.json")[body.productId];
    if (!item) throw new Error("Wholesale item not found.");
    return {
      unitAmount: item.unitAmount,
      name: item.name,
      imageUrl: "/wholesale/images/" + body.productId + ".webp",
      metadata: { product_id: body.productId, product_name: item.name, product_source: "diamond-wholesale", selected_options: item.spec }
    };
  }
  const product = await getProduct(body.productId);
  if (!product) throw new Error("Product not found.");
  if (!product.available || product.hidden) throw new Error("This product is currently unavailable.");
  if ((product.metadata?.fields||product.fields||[]).some(([label])=>label==='Chain Length') && (product.metadata?.fields||product.fields||[]).some(([label])=>label==='Diamond Size')) throw new Error('Please use the custom tennis builder and confirm your design quote before payment.');
  if (product.requiresQuote || product.metadata?.requiresQuote || product.tennisChain || product.metadata?.tennisChain) throw new Error("This catalog item requires a confirmed quote before payment. Please request current pricing.");
  const unitAmount = product.source === "manual"
    ? manualSelectedPrice(product, body.selections || {})
    : product.priceCents;
  if (!unitAmount) throw new Error("This product requires a custom price request.");
  return {
    unitAmount,
    name: product.name,
    imageUrl: product.imageUrl,
    metadata: {
      product_id: product.id,
      product_name: safeMetadataValue(product.name),
      product_source: product.source,
      category: product.category,
      selected_options: safeMetadataValue(readableSelections(body.selections || {})),
      selections: safeMetadataValue(JSON.stringify(body.selections || {})),
    },
  };
}

async function liveDiamondLine(body) {
  const diamondType = String(body.diamondType || "");
  let items = [];
  if (diamondType === "Certified Diamond" || diamondType === "Certified Color Diamond") {
    const feed = diamondType === "Certified Color Diamond" ? "certified-color" : "certified";
    const page = Math.max(1, Number(body.page) || 1);
    const cached = await getInventoryCache(`${feed}:${page}`);
    if (cached?.payload?.diamonds?.length) items = cached.payload.diamonds;
    else {
      const result = await fetchFeed(feed, page);
      if (result.stale) throw new Error("Please confirm current diamond availability before checkout.");
      items = result.diamonds;
      await setInventoryCache(`${feed}:${page}`, { diamonds: items }, 900);
    }
  } else if (diamondType === "CVD White Matching Pair" || diamondType === "CVD Color Matching Pair") {
    const feed = diamondType === "CVD Color Matching Pair" ? "matching-pair-color" : "matching-pair";
    const cached = await getInventoryCache(`${feed}:1`);
    if (cached?.payload?.items?.length) items = cached.payload.items;
    else {
      const result = await fetchVendor(feed, 1);
      items = result.items;
      await setInventoryCache(`${feed}:1`, { items, vendorTotal: result.vendorTotal }, 900);
    }
  } else {
    throw new Error("Unsupported live diamond type.");
  }
  const diamond = items.find((item) => String(item.id) === String(body.diamondId)
    || String(item.stockNumber) === String(body.stockNumber));
  if (!diamond) throw new Error("This diamond is no longer in the current active inventory.");
  if (/HPHT/i.test(`${diamond.growthMethod || ""} ${diamond.diamondType || ""}`)) {
    throw new Error("This growth method requires a confirmed quote before payment.");
  }
  const price = numericPrice(diamond.price);
  if (!price) throw new Error("This diamond requires a current price request before checkout.");
  return {
    unitAmount: Math.round(price * 100),
    name: `${diamond.shape || "CVD"} ${diamond.carat ? `${diamond.carat}ct ` : ""}${diamondType}`,
    imageUrl: diamond.imageUrl,
    metadata: {
      product_source: "live-diamond",
      product_name: safeMetadataValue(`${diamond.shape || "CVD"} ${diamond.carat ? `${diamond.carat}ct ` : ""}${diamondType}`),
      diamond_id: String(diamond.id || ""),
      stock_number: String(diamond.stockNumber || ""),
      diamond_type: diamondType,
      report_number: String(diamond.reportNumber || diamond.certificate || ""),
      selected_options: safeMetadataValue([
        diamond.shape ? `Shape: ${diamond.shape}` : "",
        diamond.carat ? `Carat: ${diamond.carat}` : "",
        diamond.color ? `Color: ${diamond.color}` : "",
        diamond.clarity ? `Clarity: ${diamond.clarity}` : "",
        diamond.cut ? `Cut: ${diamond.cut}` : "",
        diamond.stockNumber ? `Stock Number: ${diamond.stockNumber}` : "",
        diamond.reportNumber || diamond.certificate ? `Report: ${diamond.reportNumber || diamond.certificate}` : "",
      ].filter(Boolean).join(" | ")),
    },
  };
}

async function checkoutLines(body) {
  if (body.kind !== "cart") return [{ ...(await savedProductLine(body)), quantity: 1 }];
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 20) {
    throw new Error("A valid cart is required.");
  }
  return Promise.all(body.items.map(async (item) => ({
    ...(await savedProductLine({ productId: item.productId, selections: item.selections || {} })),
    quantity: Math.max(1, Math.min(10, Math.floor(Number(item.quantity) || 1))),
  })));
}

function checkoutLeadPayload({ body, line, session, origin }) {
  const hasSession = Boolean(session?.id);
  return {
    type: hasSession ? "Stripe checkout session created" : "Stripe checkout session starting",
    source: `${origin}/api/create-checkout-session`,
    customer: body.customer || {},
    followUpConsent: body.consent,
    attribution: body.attribution,
    cart: body.items || body.cart || [],
    jewelry: {
      requestType: "Stripe checkout started",
      productName: line.name,
      productCategory: line.metadata?.category || line.metadata?.product_source || "Checkout",
      budget: `$${Math.round(line.unitAmount / 100).toLocaleString("en-US")}`,
      selectedOptions: line.metadata?.selected_options || line.metadata?.selections || "",
      notes: `Customer opened a Stripe Checkout session. Kind: ${body.kind || "saved-product"}. Customer contact was validated and saved before checkout. Stripe collects billing and shipping details; payment remains unverified until confirmed.`,
    },
    checkout: {
      event: hasSession ? "checkout.session.created" : "checkout.session.starting",
      status: hasSession ? "created" : "starting",
      provider: "Stripe Checkout",
      sessionId: session?.id || "",
      url: session?.url || "",
      amountTotal: line.unitAmount,
      currency: "usd",
      metadata: line.metadata,
    },
  };
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      sendJson(res, 405, { ok: false, message: "Method not allowed." });
      return;
    }
    const body = await readJson(req);
    const contact=contactRules.validate(body);
    if(!leadDatabaseConfigured()){sendJson(res,503,{ok:false,message:'Secure checkout is temporarily unavailable. Your cart has been kept.'});return;}
    const lines = body.kind === "live-diamond"
      ? [{ ...(await liveDiamondLine(body)), quantity: 1 }]
      : body.kind === "tennis-builder"
        ? [{ ...tennisBuilder.checkoutLine(body.configuration || {}), quantity: 1 }]
        : await checkoutLines(body);
    const line = {
      ...lines[0],
      name: lines.length === 1 ? lines[0].name : `${lines.length} jewelry items`,
      unitAmount: lines.reduce((total, item) => total + item.unitAmount * item.quantity, 0),
    };
    const origin = process.env.SITE_URL || `https://${req.headers?.host || "www.thedonjewelersandjewelrynyc.com"}`;
    body.customer=contact.customer;body.consent=contact.consent;
    const startingPayload = checkoutLeadPayload({ body, line, session: null, origin });
    const lead=await checkoutLead(startingPayload,contact.key,contactRules.fingerprint(body,contact));
    if(body.contactOnly===true){
      const result=await processCheckoutContactEmail(lead,{...startingPayload,type:'Checkout contact received',notificationKey:'checkout-'+lead.publicId});
      sendJson(res,200,{ok:true,leadId:lead.publicId,contactSaved:true,notificationOk:Boolean(result.ok)});return;
    }
    if(!process.env.STRIPE_SECRET_KEY){sendJson(res,503,{ok:false,leadId:lead.publicId,message:'Your checkout inquiry was saved. Secure payment is temporarily unavailable.'});return;}

    if (!process.env.STRIPE_SECRET_KEY) {
      const fallbackPayload = {
        ...startingPayload,
        checkout: {
          ...startingPayload.checkout,
          event: "stripe.payment_link_fallback",
          status: "payment_link_opened",
          url: STRIPE_PAYMENT_LINK,
        },
      };
      if (lead) {
        try {
          const updatedLead = await updateLeadCheckout(lead.id, fallbackPayload.checkout, {
            checkout: fallbackPayload.checkout,
            checkoutSessionCreatedAt: new Date().toISOString(),
          });
          await processLeadEmails(updatedLead, fallbackPayload);
          sendJson(res, 200, { ok: true, url: STRIPE_PAYMENT_LINK, leadId: updatedLead.publicId, fallback: true });
          return;
        } catch (leadError) {
          console.warn("Lead database failed after checkout started; continuing with email fallback:", leadError?.message || leadError);
        }
      }
      await processFallbackEmails(fallbackPayload);
      sendJson(res, 200, {
        ok: true,
        url: STRIPE_PAYMENT_LINK,
        fallback: true,
        leadWarning: "Stripe secret is not configured; opened payment link and sent checkout email notification.",
      });
      return;
    }
    const stripe = stripeClient();
    if(lead.stripeSessionId){const prior=await stripe.checkout.sessions.retrieve(lead.stripeSessionId);if(prior.status!=="open")throw Error("This checkout has closed. Please start a new checkout.");sendJson(res,200,{ok:true,clientSecret:prior.client_secret,leadId:lead.publicId,reused:true});return;}
    const nameParts = String(contact.customer.name || "").trim().split(/\s+/), firstName = nameParts.shift() || "", lastName = nameParts.join(" ");
    const sessionParams = {
      mode: "payment",
      ui_mode: "embedded_page",
      line_items: lines.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: item.unitAmount,
          product_data: {
            name: item.name,
            metadata: item.metadata,
            ...((item.imageUrl || "") ? {
              images: [/^https:\/\//i.test(item.imageUrl) ? item.imageUrl : `${origin}${item.imageUrl.startsWith("/") ? "" : "/"}${item.imageUrl}`],
            } : {}),
          },
        },
      })),
      metadata: {...line.metadata,lead_id:lead.publicId},
      customer_email:contact.customer.email,
      billing_address_collection: "required",
      shipping_address_collection: { allowed_countries: ["US"] },
      phone_number_collection: { enabled: true },
      custom_fields: [
        {
          key: "first_name",
          label: { type: "custom", custom: "First name" },
          type: "text",
          optional: false,
          ...(firstName ? { text: { default_value: firstName.slice(0, 255) } } : {}),
        },
        {
          key: "last_name",
          label: { type: "custom", custom: "Last name" },
          type: "text",
          optional: false,
          ...(lastName ? { text: { default_value: lastName.slice(0, 255) } } : {}),
        },
        {
          key: "offer_code",
          label: { type: "custom", custom: "Promo code or first-purchase offer" },
          type: "text",
          optional: true,
        },
      ],
      custom_text: {
        submit: {
          message: "A $500 credit may apply to qualifying custom jewelry purchases of $2,500 or more when financed, subject to applicable terms and eligibility.",
        },
      },
      return_url: `${origin}/#/checkout-success?session_id={CHECKOUT_SESSION_ID}`,
    };
    // Black-and-gold payment form to match the site. If Stripe ever rejects the branding, fall back to the
    // default look rather than failing the checkout (separate idempotency key, since the parameters differ).
    let session;
    try {
      session = await stripe.checkout.sessions.create({ ...sessionParams, branding_settings: CHECKOUT_BRANDING }, { idempotencyKey: `checkout-${contact.key}` });
    } catch (brandingError) {
      if (!/branding/i.test(String(brandingError?.message || "") + String(brandingError?.param || ""))) throw brandingError;
      console.warn("Stripe checkout branding rejected; using default appearance:", brandingError.message);
      session = await stripe.checkout.sessions.create(sessionParams, { idempotencyKey: `checkout-${contact.key}-plain` });
    }
    const payload = checkoutLeadPayload({ body, line, session, origin });
    payload.notificationKey=`checkout-${lead.publicId}`;
    if (lead) {
      try {
        const updatedLead = await updateLeadCheckout(lead.id, payload.checkout, {
          checkout: payload.checkout,
          checkoutSessionCreatedAt: new Date().toISOString(),
        });
        await processLeadEmails(updatedLead, payload);
        sendJson(res, 200, { ok: true, clientSecret: session.client_secret, leadId: updatedLead.publicId });
        return;
      } catch (leadError) {
        console.warn("Checkout lead update failed; returning Stripe session without database recovery:", leadError?.message || leadError);
      }
    }
    let notificationWarning = "";
    try {
      await processFallbackEmails(payload);
    } catch (notificationError) {
      notificationWarning = " Checkout notification could not be sent automatically; Stripe still collected the customer and order details.";
      console.warn("Checkout fallback notification failed; returning Stripe session:", notificationError?.message || notificationError);
    }
    sendJson(res, 200, {
      ok: true,
      clientSecret: session.client_secret,
      leadWarning: `Checkout continued without database lead recovery.${notificationWarning}`,
    });
  } catch (error) {
    console.error("Checkout session creation failed", {code:"CHECKOUT_FAILED"});
    sendJson(res, 400, { ok: false, message: error.message || "Checkout could not be started." });
  }
};

module.exports._test = { ensurePromotionCode, PROMOTION_CODE, PROMOTION_COUPON_ID };

(() => {
    "use strict";
    let t;
    function n() {
        return t || (t = new Promise((t, n) => {
            const a = document.createElement("script");
            a.src = "/main.min.js?v=seo-20261206b", a.async = !0, a.addEventListener("load", t, {
                once: !0
            }), a.addEventListener("error", n, {
                once: !0
            }), document.head.appendChild(a);
        }), t);
    }
    function wireQuickInquiry() {
        const form = document.querySelector("[data-quick-inquiry]");
        if (!form || form.dataset.wired) return;
        form.dataset.wired = "true";
        const submit = form.querySelector('button[type="submit"]'), success = form.querySelector(".form-success"), error = form.querySelector(".form-error");
        const event = name => {
            if ("1" !== navigator.doNotTrack && true !== navigator.globalPrivacyControl && typeof window.gtag === "function") window.gtag("event",name,{form_id:"quick_inquiry",lead_type:"custom_quote"});
        };
        form.addEventListener("focusin",()=>{if(!form.dataset.started){form.dataset.started="true";event("form_start");}});
        form.addEventListener("submit", async e => {
            e.preventDefault();
            if (submit.disabled || !form.reportValidity()) return;
            submit.disabled = true; success.hidden = true; error.hidden = true;
            try {
                const values = new FormData(form), notes = String(values.get("notes") || "").trim();
                if (!notes || !String(values.get("fullName") || "").trim() || !String(values.get("phone") || "").trim() || values.get("contactConsent") !== "yes") throw Error("Required details missing");
                const payload = {type:"General Contact Form",source:location.origin+location.pathname,attribution:window.DonAttribution?.get()||{},customer:{fullName:String(values.get("fullName")||"").trim(),email:String(values.get("email")||"").trim(),phone:String(values.get("phone")||"").trim()},jewelry:{requestType:"General Contact Form",productCategory:"Jewelry Inquiry",notes},submission:{contactConsent:"yes"},files:[]};
                const response = await fetch("/api/send-request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
                const result = await response.json().catch(()=>({}));
                if (!response.ok || result.ok===false || (result.emailed !== true && (result.saved !== true || !result.leadId))) throw Error("Request could not be confirmed");
                success.textContent=result.emailed===true ? "Your inquiry was received. We will follow up during business hours." : "Your inquiry was saved. We will follow up during business hours.";success.hidden=false;form.reset();event("generate_lead");event("form_submit");
            } catch {
                error.textContent="We could not confirm receipt. Your entries are still here. Please call (484) 761-2008 or email us to confirm your request.";error.hidden=false;
            } finally {submit.disabled=false;}
        });
        submit.disabled=false;
    }
    window.DonWireQuickInquiry=wireQuickInquiry;
    wireQuickInquiry();
    if ("/" !== location.pathname && "/index.html" !== location.pathname || location.hash && "#" !== location.hash && "#/" !== location.hash) return void n();
    const a = document.querySelector(".brand-menu-button");
    a?.addEventListener("click", async t => {
        t.preventDefault(), await n(), document.getElementById("sidebar-open")?.click();
    }, {
        once: !0
    });
    let e = !1, o = !1;
    async function i() {
        if (e || o || "1" === navigator.doNotTrack || !0 === navigator.globalPrivacyControl) return;
        let t;
        o = !0;
        try {
            const n = await fetch("/api/site-config", {
                cache: "force-cache"
            });
            if (!n.ok) throw new Error("Analytics configuration unavailable");
            t = (await n.json()).analytics;
        } catch {
            return void (o = !1);
        }
        const measurementId=String(t?.gaMeasurementId||'');
        if(!/^G-[A-Z0-9]+$/.test(measurementId))return void(o=!1);
        let n = !t?.consentRequired;
        try {
            n = n || "granted" === localStorage.getItem("donAnalyticsConsent");
        } catch {}
        if (window.DonAttribution?.capture({
            ...t,
            consentGranted: n
        }), !t?.enabled || !n) return void (o = !1);
        e = !0, window.dataLayer = window.dataLayer || [], window.gtag = window.gtag || function() {
            window.dataLayer.push(arguments);
        }, window.gtag("js", new Date), window.gtag("config", measurementId, {
            page_path: location.pathname,
            page_location: `${location.origin}${location.pathname}`,
            ...window.DonAttribution?.campaign?.() || {},
            send_page_view: !0
        }), window.__DON_INITIAL_PAGEVIEW_SENT__ = location.pathname;
        const a = document.createElement("script");
        a.async = !0, a.src = "https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(measurementId), 
        a.dataset.ga4 = measurementId, document.head.appendChild(a);
    }
    [ "pointerdown", "keydown", "touchstart" ].forEach(t => {
        window.addEventListener(t, i, {
            once: !0,
            passive: !0
        });
    }), window.setTimeout(i, 1e4);
})();
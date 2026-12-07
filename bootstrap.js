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
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(null);
  else root.DonAttribution = factory(root);
})(typeof window !== 'undefined' ? window : null, function (browser) {
  'use strict';
  const key = 'donAttributionV1';
  const maxAge = 30 * 60 * 1000;
  let allowed = false;
  let memory = {};
  const token = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/i.test(value) && !/^\d{7,}$/.test(value) ? value.toLowerCase() : '';
  function touch(value) {
    if (!value || typeof value !== 'object') return null;
    const result = {};
    for (const field of ['source','medium','campaign','content','term']) {
      const clean = token(value[field]); if (clean) result[field] = clean;
    }
    if (!result.source) return null;
    if (typeof value.landingPath === 'string' && /^\/[a-z0-9/_-]{0,179}$/i.test(value.landingPath)) result.landingPath = value.landingPath;
    const time = Date.parse(value.observedAt);
    if (Number.isFinite(time)) result.observedAt = new Date(time).toISOString();
    result.evidence = value.evidence === 'campaign_tag' ? 'campaign_tag' : value.evidence === 'referrer' ? 'referrer' : 'direct_or_unknown';
    return result;
  }
  function sanitize(value) {
    if (!value || typeof value !== 'object') return {};
    const first = touch(value.first), last = touch(value.last);
    return first && last ? {first,last,model:'session_first_and_latest_non_direct',identity:'anonymous_campaign_context'} : {};
  }
  function parse(href, referrer, now = Date.now()) {
    let url; try { url = new URL(href); } catch { return null; }
    const fields = {};
    for (const field of ['source','medium','campaign','content','term']) fields[field] = token(url.searchParams.get('utm_' + field));
    let evidence = fields.source ? 'campaign_tag' : 'direct_or_unknown';
    if (!fields.source) {
      let host = ''; try { const ref = new URL(referrer); if (ref.hostname !== url.hostname) host = ref.hostname.toLowerCase(); } catch {}
      const matches = domain => host === domain || host.endsWith('.' + domain);
      fields.source = matches('instagram.com') ? 'instagram' : matches('facebook.com') ? 'facebook' : matches('google.com') ? 'google' : host ? 'other_referral' : 'direct_or_unknown';
      fields.medium = fields.source === 'google' ? 'organic' : ['instagram','facebook'].includes(fields.source) ? 'social' : host ? 'referral' : 'unknown';
      evidence = host ? 'referrer' : 'direct_or_unknown';
    }
    return touch({...fields,landingPath:url.pathname,observedAt:new Date(now).toISOString(),evidence});
  }
  function clear() { memory = {}; if (browser) try { browser.sessionStorage.removeItem(key); } catch {} }
  function capture(options = {}) {
    if (!browser) return {};
    allowed = options.enabled === true && browser.navigator.doNotTrack !== '1' && browser.navigator.globalPrivacyControl !== true && (!options.consentRequired || options.consentGranted === true);
    if (!allowed) { clear(); return {}; }
    const now = Date.now();
    let stored = memory;
    try { stored = JSON.parse(browser.sessionStorage.getItem(key) || '{}'); } catch {}
    const previous = sanitize(stored);
    const current = parse(browser.location.href, browser.document.referrer, now);
    if (!current) return {};
    const active = previous.first && Number.isFinite(Date.parse(previous.first.observedAt)) && now - Date.parse(previous.first.observedAt) >= 0 && now - Date.parse(previous.first.observedAt) < maxAge;
    const next = active ? {first:previous.first,last:current.source === 'direct_or_unknown' ? previous.last : current} : {first:current,last:current};
    memory = sanitize(next);
    try { browser.sessionStorage.setItem(key,JSON.stringify(memory)); } catch {}
    return memory;
  }
  function get() { if (!allowed || !browser || browser.navigator.doNotTrack === '1' || browser.navigator.globalPrivacyControl === true) { clear(); return {}; } return sanitize(memory); }
  function campaign() {
    const last = get().last;
    if (!last || last.evidence !== 'campaign_tag' || parse(browser.location.href, '')?.evidence !== 'campaign_tag') return {};
    const fields = {};
    for (const [key,name] of [['source','campaign_source'],['medium','campaign_medium'],['campaign','campaign_name'],['content','campaign_content'],['term','campaign_term']]) if(last[key]) fields[name]=last[key];
    return fields;
  }
  return {parse,sanitize,capture,get,campaign};
});

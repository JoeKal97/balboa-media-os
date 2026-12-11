/*
 * MBH Meta Pixel — single install point for missoulabusinesshub.com and
 * stories.missoulabusinesshub.com (GoHighLevel).
 *
 * Install ONCE per page, in GHL site/funnel "Tracking code > Header" (or the
 * Business Spotlight template header). Do NOT also enable GHL's built-in
 * "Facebook Pixel" integration field, or every event will fire twice.
 *
 * Events:
 *   PageView        every page, once
 *   ViewContent     only on pages marked <body data-mbh-page="spotlight" ...>
 *   AdvertiserClick (custom) on outbound clicks to an advertiser link
 *   Lead            only when MBH.trackLead() is called after a confirmed
 *                   successful Business Spotlight submission
 *
 * Privacy: sends no form values, names, emails or phones. Automatic advanced
 * matching must stay OFF in Events Manager. autoConfig is disabled so Meta
 * does not auto-detect button clicks or scrape page metadata.
 *
 * GA4 / UTMs: this script never calls preventDefault, never rewrites hrefs,
 * and never touches gtag/dataLayer, so existing GA4 outbound events and UTM
 * parameters are unaffected.
 */
(function (w, d) {
  'use strict';

  var PIXEL_ID = 'REPLACE_WITH_VERIFIED_MBH_DATASET_ID'; // from Events Manager, see AUDIT.md §1
  var HONOR_GPC = true;  // browsers sending Global Privacy Control get no Meta tracking

  if (w.__mbhMetaLoaded) return;            // guard against double install
  w.__mbhMetaLoaded = true;
  if (!/^\d{10,20}$/.test(PIXEL_ID)) {      // never load with a placeholder
    if (w.console) console.warn('[MBH] Meta Pixel ID not set; tracking disabled');
    return;
  }
  if (HONOR_GPC && w.navigator && w.navigator.globalPrivacyControl === true) {
    w.MBH = w.MBH || {}; w.MBH.trackLead = function () {};  // keep callers safe
    return;
  }

  /* Standard Meta base code (unchanged) */
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(w,d,
  'script','https://connect.facebook.net/en_US/fbevents.js');

  w.fbq('set', 'autoConfig', false, PIXEL_ID);
  w.fbq('init', PIXEL_ID);                   // no user data object = no manual advanced matching
  w.fbq('track', 'PageView');

  // Only short, non-personal identifiers are allowed through.
  function clean(v) {
    if (v == null) return undefined;
    v = String(v).trim().toLowerCase().slice(0, 80);
    if (!v || /@|\d{7,}/.test(v)) return undefined;  // looks like an email or phone: drop it
    return v.replace(/[^a-z0-9._\- ]/g, '');
  }
  function params(obj) {
    var out = {};
    for (var k in obj) { var c = clean(obj[k]); if (c) out[k] = c; }
    return out;
  }

  function bodyData(name) { return d.body && d.body.getAttribute('data-' + name); }

  /* ViewContent: Business Spotlight pages only, once per page load */
  function viewContent() {
    if (bodyData('mbh-page') !== 'spotlight') return;
    w.fbq('track', 'ViewContent', params({
      content_type: 'business_spotlight',
      content_category: bodyData('mbh-category'),
      spotlight: bodyData('mbh-spotlight'),
      advertiser: bodyData('mbh-advertiser')
    }));
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', viewContent);
  else viewContent();

  /* AdvertiserClick: outbound referral to the featured business */
  var site = /(^|\.)missoulabusinesshub\.com$/i;
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var url;
    try { url = new URL(a.href, w.location.href); } catch (_) { return; }
    if (!/^https?:$/.test(url.protocol)) return;        // skip mailto:, tel:, etc.
    var marked = a.hasAttribute('data-mbh-advertiser');
    if (!marked && site.test(url.hostname)) return;      // internal link
    if (!marked && bodyData('mbh-page') !== 'spotlight') return; // only spotlight outbound
    w.fbq('trackCustom', 'AdvertiserClick', params({
      advertiser: a.getAttribute('data-mbh-advertiser') || bodyData('mbh-advertiser'),
      spotlight: bodyData('mbh-spotlight'),
      link_domain: url.hostname,                          // domain only, never full URL/query
      placement: a.getAttribute('data-mbh-placement')
    }));
  }, { capture: true, passive: true });

  /* Lead: call MBH.trackLead() ONLY after the submission is confirmed. */
  var leadSent = false;
  w.MBH = w.MBH || {};
  w.MBH.trackLead = function () {
    if (leadSent) return;
    var key = 'mbh_lead_' + (w.location.pathname || '/');
    try { if (w.sessionStorage.getItem(key)) return; w.sessionStorage.setItem(key, '1'); } catch (_) {}
    leadSent = true;
    w.fbq('track', 'Lead', params({
      content_name: 'business_spotlight_submission',
      spotlight: bodyData('mbh-spotlight')
    }));
  };
  // Thank-you page variant: <body data-mbh-lead="spotlight"> fires Lead on load.
  function leadOnLoad() { if (bodyData('mbh-lead') === 'spotlight') w.MBH.trackLead(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', leadOnLoad);
  else leadOnLoad();
})(window, document);

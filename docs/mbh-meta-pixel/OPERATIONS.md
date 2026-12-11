# MBH Meta Pixel — Verification, Preflight, Advertiser Reporting

## A. Launch verification (run once after install, before any campaign uses the events)
1. **Pixel Helper** (Chrome extension) on the homepage: exactly one pixel ID (the verified MBH ID), exactly **one** PageView, no warnings
   about duplicate pixels or automatic events.
2. **Events Manager → dataset → Test events**: enter a Spotlight URL and open it in the linked browser. Expect PageView + ViewContent
   (`content_type=business_spotlight`). Click the advertiser CTA and expect one `AdvertiserClick` with `advertiser` and `link_domain`.
   Submit a test Spotlight entry (test data only) and expect one `Lead` only after the thank-you page/confirmed response. Refresh: no second Lead.
3. Inspect the payloads in Test events / browser DevTools (`facebook.com/tr` requests): **no** `em`, `ph`, `fn`, `ln`, `ud[...]` fields
   and no form values in `dl` (page URL) or custom data.
4. **Settings**: automatic advanced matching OFF; Automatic events (button click / page metadata) not producing extra events.
5. **GA4 (stories domain, once audited) → Realtime / DebugView**: page_view, existing outbound click events and UTM-attributed sessions
   still appear exactly as before. Compare one outbound click's `link_url` with the UTM string in the template; it must be identical.
6. With a browser that sends GPC (e.g. Brave, or Firefox with GPC on), confirm no `facebook.com/tr` requests.
7. Record the results (date, tester, pass/fail per line) in the campaign file. Remove test events from reports.

## B. Campaign preflight checklist: add these lines to the existing Business Spotlight checklist
- [ ] Spotlight page built from the permanent template; `data-mbh-page="spotlight"`, `data-mbh-spotlight`, `data-mbh-advertiser`, `data-mbh-category` set (slugs only, no personal names, no health/financial-status terms)
- [ ] Every advertiser CTA has `data-mbh-advertiser` (+ `data-mbh-placement`); href and UTMs unchanged from plan (`utm_source=mbh&utm_medium=spotlight&utm_campaign=<yyyy-mm>-<advertiser>`)
- [ ] Pixel Helper: one pixel, one PageView, ViewContent present
- [ ] Test events: AdvertiserClick fires once per click; Lead fires once, only after confirmed submit
- [ ] GA4 Realtime: page_view + outbound click still recorded
- [ ] Thank-you URL carries no form values
- [ ] Privacy policy linked in footer and next to the form
- [ ] Special Ad Category reviewed: housing, employment, financial products/services, social issues/elections/politics → declare in Ads Manager
- [ ] Optimization event chosen deliberately (ViewContent / AdvertiserClick custom conversion / Lead) and agreed with advertiser
- [ ] No edits to already-active campaigns without owner approval

## C. Advertiser reporting: add a Meta section to the per-advertiser report
Source: Events Manager / Ads Manager, filtered by `advertiser = <slug>` (create a **custom conversion** on `AdvertiserClick`
with rule `advertiser equals <slug>` per advertiser, once the event has history; this is a reporting object, not a new dataset).

| Metric | Source | Note |
|---|---|---|
| Spotlight views | Meta ViewContent (advertiser=slug) and GA4 page_view | Report both; they will differ (ad blockers, GPC, consent) |
| Referral clicks to advertiser | Meta AdvertiserClick and GA4 outbound click | GA4 remains the system of record; Meta is directional |
| UTM sessions on advertiser's site | Advertiser's analytics (`utm_source=mbh`) | Ask advertiser for it; strongest proof of value |
| Spotlight submissions (Leads) | Meta Lead and GHL form submissions | GHL count is authoritative |
| Paid reach / CPM / cost per AdvertiserClick | Ads Manager | Only for campaigns that promoted this spotlight |

Reporting rules: aggregate counts only, no visitor-level or personal data shared with advertisers. State the attribution
window used (Meta default: 7-day click / 1-day view). Note that browser tracking undercounts.

The internal OS (`/analytics`) does not store Meta data yet. If you want these figures there, that would be a separate,
explicitly approved change (a manual-entry table like `revenue_tracking`).

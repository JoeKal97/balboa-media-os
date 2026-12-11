# MBH Meta Pixel — Implementation Plan (prepared, not deployed)

Prerequisites: AUDIT.md §3 items 1–3 resolved. Nothing here creates a dataset, changes a campaign,
or enables automatic advanced matching.

## 1. One install point
`mbh-meta-tracking.js` is the only Meta code for both domains.
- Paste it inside `<script>…</script>` in GHL **Settings → Tracking code → Header**, at site level for
  `missoulabusinesshub.com` and at funnel level for `stories.missoulabusinesshub.com`. Or put it in the Spotlight page template header.
- **Leave GHL's built-in "Facebook Pixel ID" field empty** (or remove the custom code if you prefer that field). Using both = duplicate PageView.
- Do not add the pixel through GTM as well. A `window.__mbhMetaLoaded` guard stops a second copy on the same page,
  but not GHL's native integration.
- If the AI Studio site exposes no Tracking-code panel, add the script verbatim as a head script through the AI Studio editor.

## 2. Events

| Event | Type | Fires when | Parameters (non-personal only) |
|---|---|---|---|
| PageView | standard | every page load, once | none |
| ViewContent | standard | page body has `data-mbh-page="spotlight"` | `content_type=business_spotlight`, `content_category`, `spotlight` (slug), `advertiser` (slug) |
| AdvertiserClick | **custom** (`trackCustom`) | click on an `http(s)` link with `data-mbh-advertiser`, or any external link on a Spotlight page | `advertiser`, `spotlight`, `link_domain` (hostname only), `placement` |
| Lead | standard | `MBH.trackLead()` after a confirmed submission, or a thank-you page with `data-mbh-lead="spotlight"` | `content_name=business_spotlight_submission`, `spotlight` |

Dedup rules built in: guard against double load; `autoConfig=false` (no Meta auto-detected clicks or metadata scraping);
Lead fires once per page and is blocked on refresh (sessionStorage). If the Conversions API is added later, send the
same `eventID` from browser and server. Not in scope now.

## 3. Business Spotlight landing page template (permanent)
Add to the template's `<body>` tag (GHL: page **Settings → Custom body attributes**, or a custom-code element that sets them):
```html
<body data-mbh-page="spotlight" data-mbh-spotlight="acme-bakery"
      data-mbh-advertiser="acme-bakery" data-mbh-category="food-drink">
```
`spotlight` / `advertiser`: lowercase business slug, never a person's name. `category`: generic, never a health condition.
`advertiser` is the key used in advertiser reports.
For each outbound advertiser button/link, **keep the existing href and UTMs exactly**, and add attributes only:
```html
<a href="https://acmebakery.com/?utm_source=mbh&utm_medium=spotlight&utm_campaign=2026-12-acme"
   data-mbh-advertiser="acme-bakery" data-mbh-placement="hero-cta">Visit Acme Bakery</a>
```
The script never calls `preventDefault`, never rewrites `href`, and never touches `gtag`/`dataLayer`.
Existing GA4 outbound-click events and UTM parameters keep working unchanged. Verified in a headless test: a GA4 click
listener and the UTM string were identical before and after.

## 4. Lead on *successful* Spotlight submission
The current AI Studio forms show success without waiting for GHL (AUDIT.md §2), so don't tie Lead to the toast. Pick one:
- **A (preferred, no code change):** Make the Spotlight form a GHL form/survey whose on-submit action redirects to a
  dedicated thank-you page with `data-mbh-lead="spotlight"`. GHL only redirects after it accepts the submission.
  The redirect URL must **not** carry form values (no `?email=`, `?name=`). Meta receives the page URL.
- **B (code change in AI Studio app):** `const r = await fetch(...); if (r.ok) window.MBH && MBH.trackLead();`,
  replacing the fire-and-forget call.

Never pass form fields to `fbq`. `params()` in the script also drops anything that looks like an email or a long number.

## 5. Sensitive data guardrails
- Automatic advanced matching: **OFF** (Events Manager → dataset → Settings). Manual matching: none (`fbq('init', ID)` has no user object).
- No PII in URLs Meta can see: page URLs, thank-you redirects and UTMs must not include names, emails, phones or free text.
- Spotlight slugs/categories: business names only, no individuals' names, no health conditions or financial-status terms.
- Honors Global Privacy Control (`HONOR_GPC = true`): GPC browsers get no Meta tracking.
- If Events Manager flags the domain under Meta's restricted-data rules (e.g. a health business spotlight), custom
  parameters and some events may be blocked. Keep parameters generic and do not work around flags.

## 6. Privacy policy and consent (needs owner/counsel sign-off)
- **Required before launch:** a privacy policy linked in every page footer and near each form. The Meta Business Tools Terms
  require clear notice that third parties (Meta) use cookies/pixels to collect data and serve ads, plus how users can opt out
  (link to Meta's ad preferences and aboutads.info / optout.networkadvertising.org). Also disclose GA4 and GoHighLevel.
- **Montana (MCDPA):** applies above a volume threshold of Montana consumers processed per year (lowered by a 2025 amendment).
  MBH may fall below it, but counsel should confirm. Covered controllers must offer a targeted-advertising opt-out and honor
  universal opt-out signals such as GPC. The script already honors GPC, so this is a low-cost safeguard.
- US-only audience: no EU/UK-style opt-in banner is required for Meta by default. If the site targets EU/UK visitors, gate
  `mbh-meta-tracking.js` behind consent instead.
- The "Join the Hub" consent checkbox is **email consent**. Do not treat it as advertising-tracking consent.

## 7. Special Ad Categories (campaign-side, review per advertiser)
MBH spotlights are generally not a Special Ad Category. **Declare one in Ads Manager when the promoted spotlight's
offer is about:** housing/real estate, employment (hiring, job listings), financial products and services
(loans, credit, insurance, banking, investing), or social issues, elections and politics. Those campaigns lose age, gender and
ZIP-level targeting, as well as some audience/lookalike options. Check Meta's current SAC rules in Ads Manager at setup.
Tracking itself doesn't change, but never encode protected traits in event parameters or audiences.
This review is in the preflight checklist (OPERATIONS.md). **No active campaigns are to be changed as part of this work.**

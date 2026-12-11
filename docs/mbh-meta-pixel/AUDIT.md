# MBH Meta Pixel — Infrastructure Audit

Audit date: 2026-12-11. Method: read-only fetch of public HTML and JS bundles.
No accounts were logged into, nothing was created or changed, and no campaigns were touched.

## 1. Meta Pixel / dataset — ownership and ad account (NOT VERIFIED: needs Meta access)

- **No Meta Pixel is installed** on `missoulabusinesshub.com`. No `fbq`, no `fbevents.js`, no `facebook.com/tr`
  in the HTML or in either JS bundle (`/assets/index-*.js`, `/assets/routes-*.js`).
- The existing MBH pixel/dataset ID could not be found on any public page, so its ownership could not be checked from here.
  **Do not create a new one.** In Meta Business Settings, a Business admin should:
  1. Go to **Business Settings → Data sources → Datasets**. List every dataset. Note the ID, the **owning Business Portfolio**,
     and the creation date. Expect one for MBH. If there are several (e.g. one auto-created by GHL or by a boosted post),
     pick the one with event history and owned by the Balboa Media / MBH portfolio.
  2. On that dataset, go to **Connected assets**. Confirm that the MBH **ad account** is connected, plus the MBH Page if one is used.
  3. On that dataset, go to **Settings**. Confirm that **Automatic advanced matching is OFF** and stays off.
  4. Check **Business Settings → Brand safety → Domains**. Confirm `missoulabusinesshub.com` is verified for this Business.
  5. Check whether a pixel ID is already pasted into GHL: **Sites/Funnels → Settings → Facebook Pixel ID** and
     **Settings → Tracking code** (site-level and funnel-level). If one is there, that is the existing dataset.
     It is not currently rendering on the homepage.
  6. Paste the confirmed ID into `mbh-meta-tracking.js` (`PIXEL_ID`). The script refuses to load with a placeholder.

## 2. Existing tracking found

### missoulabusinesshub.com (GHL AI Studio / "Vibe" React app)
| Item | Finding |
|---|---|
| Platform | GoHighLevel AI Studio site (assets on `vibe.filesafe.space`, project `1791580628089541461`), TanStack/React SPA, single route `/` with anchor sections |
| Meta Pixel | **None** |
| GA4 / gtag / GTM | **None** in HTML or bundles. Nothing to preserve on this domain today. If GA4 is configured in GHL, it is not rendering. |
| Outbound click events | **None** |
| UTM handling | None in code. The site has no outbound advertiser links (only `mailto:hello@…`). |
| GHL tracking | Forms POST to `backend.leadconnectorhq.com/external-tracking/events` (LeadConnector form tracking) |
| Forms | "Join the Hub Signup" (fullName, businessName, email, phone, consent checkbox → "Email Consent" custom field). "Missoula Visibility Checkup" (businessName, contactName, email, phone, website, primaryChallenge). |
| Business Spotlight | A `#spotlight` section only; its CTA "Nominate a local business" scrolls to the Checkup form (`#contact`). There is **no dedicated Spotlight submission form** on this domain. |
| Privacy policy | **Missing.** `/privacy`, `/privacy-policy` and `/terms` all 404, and no privacy link appears in the page. |

**Lead-timing caveat.** Both forms fire-and-forget the LeadConnector POST (`fetch(...).catch(()=>{})`) and show the success
toast immediately. "Success" in the UI therefore means "passed client-side validation", not "GHL received it". A `Lead`
tied to that toast would over-count. See IMPLEMENTATION.md §4 for the fix.

**Observation.** The SPA fallback route (e.g. `/sitemap.xml`) serves a different page title ("Get Found. Get Customers. Grow Local.")
than `/` ("Free Local Business Resources"). This suggests a stale build is still published. Check before adding tags.

### stories.missoulabusinesshub.com
- `/` returns a GHL-style 404, `robots.txt` is empty and `sitemap.xml` is an empty `<urlset>`.
  No Spotlight page URLs are discoverable publicly, so **this domain's GA4, outbound events and UTMs could not be audited.**
- **Needed:** one or two live Spotlight URLs, or a GHL export or screenshots of the funnel's **Settings → Tracking code**
  and the page's custom JS/HTML elements. Then re-run this audit before installing anything there.

## 3. Gaps blocking a compliant launch
1. Confirmed dataset ID and ownership (§1). Needs a Meta Business admin.
2. **Privacy policy page**: required by the Meta Business Tools Terms before the pixel fires. See IMPLEMENTATION.md §6.
3. Stories-domain tracking inventory (§2). Needed so existing GA4 and UTM behaviour is preserved, not assumed.
4. Server-confirmed submission signal for `Lead` (thank-you page or awaited response).

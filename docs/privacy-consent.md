# Privacy and consent

Status: Draft v0.1 · Last updated 2027-01-02
Related: [Security.md](Security.md) · [customer-accounts.md](customer-accounts.md) · [PRD.md](PRD.md)

> **Not legal advice.** This is the engineering plan for handling personal data responsibly. The owner should have the final Privacy Policy reviewed by someone qualified before launch.

## 1. Principles

1. **Collect the minimum.** Every field needs a reason in the data inventory (§2). New fields mean updating this doc and the Privacy Policy.
2. **Use data only for what we said.** Inquiry data is for answering that inquiry. It isn't for marketing unless the person opted in separately.
3. **Analytics are opt-in only.** War Room page stats (D-20) run only after the visitor clicks Accept, and so will Google Analytics, the one third-party tracker (D-07). No ad pixels, no social widgets, no fingerprinting. Fonts are self-hosted via `next/font`.
4. **Easy to see, change and delete** your data.
5. **No pre-checked boxes.** Optional consents are separate from submitting the form.

## 2. Data inventory

| Data | Collected from | Purpose | Stored in | Who can see it | Kept for (Proposed, D-15) |
|---|---|---|---|---|---|
| Name, email, phone | Contact form; account | Reply to the inquiry | Database; **copy in owner's Gmail** via the notification | Owner | 24 months after last activity |
| Date needed, treat, message | Contact form | Plan and quote the order | Database; Gmail copy | Owner | Same |
| Messages and inspiration photos (Phase 3) | Threads | Design the order | Database; private storage | Owner and that customer | Same; deleted with the inquiry |
| Account (email, sign-in records, session) | Sign-in | Access to own inquiries | Auth provider | System | Until account deletion |
| Consent records | Form checkboxes | Proof of what was agreed | Database | Owner | As long as the consent applies, plus 2 years |
| Hashed IP, timestamps | Rate limiting | Abuse prevention | Database | System | 30 days |
| Hashed IP, request count | Page-view rate limiting, **only after Accept** | Abuse prevention | Server memory only | System | One hour, or until the server restarts |
| Page views: page path, external referrer (site address only), random visit ID, first-visit yes/no, load time, screen width, browser name and version (`User-Agent`), time | War Room page stats, **only after Accept** (D-20) | Learn which pages people visit | War Room, the project dashboard (outside this site) | Owner, developer | Set in War Room. **Unknown: confirm before writing the Privacy Policy** |
| Turnstile signals | Turnstile widget | Bot detection | Cloudflare | Cloudflare | Per Cloudflare's policy |
| Usage data: pages viewed, referrer, device and browser, approximate location, `_ga` cookie ID | Google Analytics, **only after Accept** | Learn which pages and posts bring inquiries | Google | Owner, developer (GA dashboard) | GA data retention set to **2 months** (the minimum; standard reports are unaffected); cookies expire after 13 months |
| Cookie consent choice | Consent banner | Remember Accept or Decline | Visitor's browser (`localStorage`) | Nobody else | Until cleared, or 12 months, then ask again |
| Page speed measurements: page address, device type, country | Vercel Speed Insights (PR #2) | Find slow pages | Vercel | Developer | Per provider. Sets no cookies. **Name it in the Privacy Policy** |
| Server request logs | Hosting | Operations, security | Hosting provider | Developer | Per provider (short) |

**Gmail copies**: Phase 1 notifications put inquiry details in the owner's inbox. Deleting data from the site doesn't delete those emails. The owner deletes them by hand when a customer asks, and the Privacy Policy says email is used.

## 3. Laws to plan around (US, California-based business; confirm Q-01)

| Law | Applies? | What it means here |
|---|---|---|
| **CalOPPA** (California Online Privacy Protection Act) | **Yes**: any commercial site collecting personal info from California residents | A conspicuously linked Privacy Policy (footer link, already in the design) that lists what we collect, who we share it with, how to review or change it, how policy changes are announced, the effective date, and how we respond to Do Not Track signals |
| **CCPA/CPRA** | Probably not: thresholds start around $25M revenue or large-scale data sales | Follow its good practices anyway: honor access and deletion requests within 45 days, honor Global Privacy Control, never sell or share data |
| **COPPA** | Only if directed to children under 13 | The site isn't directed to children (D-16). Don't knowingly collect data from under-13s; if it happens, delete it |
| **CAN-SPAM** | Only for marketing email | Inquiry replies and notifications are transactional. A future newsletter needs opt-in, an unsubscribe link and a physical postal address (a PO box is fine) |
| **GDPR** | Not targeted (local US business) | Revisit if she ever ships or markets outside the US |

## 4. Consent and notice in the UI

**Contact form (Phase 1)**
- Notice under the submit button, no checkbox needed (answering is what the person asked for). PLACEHOLDER wording, owner to approve:
  > We'll use your details only to reply about your order. See our [Privacy Policy](/privacy-policy).
- **Optional, unchecked** checkbox, only if the owner wants it (Q-photo):
  > You may share photos of my finished order (just the treats, no names) on the website and social media.
- No marketing checkbox until a newsletter exists.

**Sign-in (Phase 3)**: one line linking the Privacy Policy. No separate consent needed.

**Recording consent**: optional consents are stored in `consents` with purpose, granted (true/false), policy version, source (e.g. `contact_form`) and timestamp. Withdrawing writes a new row; history is never overwritten.

## 5. Cookies, storage and analytics (D-07: Google Analytics, **Decided**)

| Name | Purpose | Category | When |
|---|---|---|---|
| Auth session cookies | Keep the owner (Phase 2) or a customer (Phase 3) signed in | Strictly necessary | Only after sign-in |
| Turnstile | Bot check on forms | Strictly necessary (security) | On pages with a protected form; confirm Cloudflare's current cookie behavior |
| `_ga`, `_ga_<ID>` | Google Analytics visitor and session IDs | **Analytics: opt-in only** | Only after Accept |
| `sessionStorage` visit ID (`eb-visit-id`) | Group the pages of one visit in War Room page stats | **Analytics: opt-in only** | Only after Accept; deleted on Decline or when the tab closes |
| `localStorage` first-visit flag (`eb-visited`) | Tell new visitors from returning ones in War Room page stats | **Analytics: opt-in only** | Only after Accept; deleted on Decline |
| `localStorage` consent choice (`eb-consent`) | Remember Accept or Decline | Strictly necessary for the banner; never leaves the device | After choosing |
| `localStorage` theme choice | Remember light/dark (if a toggle is added) | Functional; never leaves the device | After choosing |

### 5.1 Consent model (Proposed: opt-in)

- **Opt-in.** Nothing from Google loads, not even a cookieless ping, until the visitor clicks Accept. This is Google Consent Mode's "basic" setup. (US law likely wouldn't require opt-in for this business. It's chosen because it's simple, clearly fair, and already compliant if laws or audiences change. The alternative, a notice with GA on by default and a Decline button, collects more data; it needs an owner decision.)
- **Banner** (FR-G7): short text, **Accept** and **Decline** with equal size and style, and a Privacy Policy link. No pre-ticked boxes, no "by continuing to browse you agree". It doesn't block the page.
  PLACEHOLDER wording, owner to approve:
  > We'd like to use Google Analytics cookies to see which pages and treats people like. Okay with that?

  The built banner names what runs today, and also awaits approval (`content/en/consent.ts`):
  > We'd like to use War Room page stats to see which pages and treats people like. Okay with that?

  Adding Google Analytics means new wording and a new policy version, so everyone is asked again.
- Choice stored in `localStorage` as `{ analytics: 'granted' | 'denied', version, decidedAt }`. Asked again after 12 months or when the policy version changes.
- **"Cookie settings" link in the footer** reopens the banner. Declining after accepting deletes the visit ID and first-visit flag and stops War Room page stats at once. For Google Analytics, it also deletes the `_ga*` cookies and stops GA on the next page load.
- **Global Privacy Control** (`navigator.globalPrivacyControl === true`) counts as Decline: don't show the banner, and don't load any analytics. Opening Cookie settings then shows a short note saying why stats stay off.
- Never on `/admin`, `/account` or `/sign-in`, whatever the choice.

### 5.2 Google Analytics settings (configure in the GA4 property)

- Data retention: **2 months**. Google Signals: **off**. Ads personalization and ad-related data sharing: **off**. No User-ID feature.
- `cookie_expires` set to about 13 months.
- **No personal data sent to Google**: no names, emails, phones, message text or inquiry IDs in events, page titles or URLs. The contact form posts with a Server Action, so form fields never appear in URLs; `?treat=` values are fine.
- Filter out internal traffic (the owner's and developer's visits) with a GA internal-traffic rule or by declining on their own devices.
- Google's terms require the Privacy Policy to disclose GA use (§8).

### 5.3 Anything else

Adding another non-essential tool (Meta Pixel, embedded social feeds, YouTube embeds and the like) requires a decision log entry, a new category in the banner, a CSP update and a Privacy Policy update. Embed videos with privacy-enhanced modes and click-to-load.

### 5.4 War Room page stats (D-20)

- After Accept, the browser posts each page view to this site's own `/api/page-view`. The server checks it, adds the key and passes it to War Room. The browser never contacts War Room, so the CSP needs no new origin.
- **Never sent:** names, contact details, inquiry details, query strings, full referrer addresses or IP addresses.
- This site keeps no copy. Only production sends views.
- Consent is recorded only in the visitor's browser, because there is no database for the `consents` table yet.
- The Privacy Policy has to describe these stats **before** the key is added to Vercel (§8).

The contact page's "Email your request" button opens the visitor's own email app, so the site receives nothing.

The "Share this page" button (FR-G8) needs none of this. It uses the phone's own share menu, loads nothing from third parties, and doesn't record who shares or where.

## 6. Photos and children

- Photos in the gallery, blog and Instagram show **the treats**. People who can be identified, especially children, appear only with permission from them or their parent, recorded by the owner.
- Inspiration photos customers send are used only for their order and are never published.
- The owner's own photos (My Story) appear only with her explicit OK (Q-11).
- Uploaded images are stripped of location data (Security.md §6).

## 7. Handling requests (access, correction, deletion)

- Contact: the owner's email in the Privacy Policy. Phase 3 adds self-service download and delete in `/account`.
- Respond within **45 days** (CCPA standard; aim for 10). Verify the person by replying from the address on file, or by a signed-in session.
- Deletion covers database rows, storage files and auth records, plus a reminder to the owner to delete Gmail copies. Backups age out on their normal schedule.
- Keep a simple log of requests (date, type, completed date) without the deleted content.

## 8. Privacy Policy page (`/privacy-policy`)

Must be **live before the contact form accepts submissions** (PRD §6). Outline, which the owner fills in and approves:

1. Who we are and how to contact us.
2. What we collect (from §2, in plain language).
3. How we use it (reply to inquiries, run your account, keep the site secure).
4. Who we share it with, by name: hosting (Vercel, D-04), database and storage (Supabase), email delivery (Resend), bot protection (Cloudflare Turnstile), and analytics (War Room page stats and Google, only with consent). We never sell or share it for advertising.
5. How long we keep it (D-15).
6. Your choices: access, correct, delete, withdraw photo consent; how to ask.
7. Cookies and analytics (§5): War Room page stats, what they collect and how long they're kept (§5.4); that we use **Google Analytics** with cookies only if you accept; what it collects; a link to Google's "How Google uses information from sites or apps that use our services" page (policies.google.com/technologies/partner-sites) and to the Google Analytics opt-out browser add-on; how to change your choice ("Cookie settings" in the footer); how we treat Do Not Track (CalOPPA requires saying so) and Global Privacy Control.
8. Children's privacy (D-16).
9. Security, in one honest paragraph.
10. Changes to this policy; effective date.

Store the policy version (e.g. `2027-01-v1`) in code, so consent records can reference it.

## 9. Open questions

- Consent model: opt-in (proposed, §5.1), or a notice with GA on by default and a Decline button?
- D-15: are 24 months right for keeping inquiries? Does she want longer history for repeat customers?
- D-16: 13+, or should ordering be 18+ (parents order for kids)?
- Does she want the photo-feature checkbox on the form?
- Is a newsletter planned (it brings CAN-SPAM duties and needs a postal address)?

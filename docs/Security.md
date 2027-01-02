# Security

Status: Draft v0.1 · Last updated 2027-01-02
Related: [architecture.md](architecture.md) · [customer-accounts.md](customer-accounts.md) · [privacy-consent.md](privacy-consent.md) · [deployment.md](deployment.md)

A small site, but it holds real people's names, contact details, event dates and (Phase 3) private photos, sometimes of children's birthday plans. Treat that data with care.

## 1. What we protect, and from what

| Asset | Main threats |
|---|---|
| Customer data (names, emails, phones, dates, messages, photos) | One customer reading another's data; database exposed through the public API key; leaks in logs or email |
| Owner account | Takeover leading to a defaced site, a data leak or messages sent as the owner |
| Contact form and email sending | Spam floods; using the form to email strangers; burning the email quota |
| Uploaded files | Malware, oversized files, hidden location data in photos |
| Blog and messages | Script injection (XSS) through content that gets rendered |
| Secrets (API keys) | Committed to git or shipped to the browser |

## 2. Non-negotiables

1. **Check auth inside every Server Action, Route Handler and data function**, not only in `proxy.ts` or layouts. Server Actions are public endpoints. (A 2025 Next.js middleware bypass, CVE-2025-29927, showed why proxy/middleware must never be the only check.)
2. **Validate every input on the server** with the shared Zod schema. Client checks are for convenience only.
3. **Secrets stay on the server**: no `NEXT_PUBLIC_` prefix, `import 'server-only'` in modules that use them, never logged.
4. **Row Level Security on every table**, deny by default (§4).
5. **No `dangerouslySetInnerHTML` with content from a person**. Markdown is rendered through a sanitizer (§7).
6. **No personal data in logs, error trackers, analytics or URLs.** Log IDs, not names, emails or message text.
7. **Success only after the backend confirms.** Never show "sent" before the save succeeds.

## 3. Authentication and sessions

- Customers: passwordless email codes, optional Google (customer-accounts.md §4). Owner: email code **plus a required second factor**.
- Session cookies: `HttpOnly`, `Secure`, `SameSite=Lax`, scoped to the site's domain. Rotate the session on sign-in and on role changes.
- Rate-limit code requests (10 per email per hour) and code attempts (5 wrong codes invalidate the code).
- Server helpers in `lib/auth/`:
  - `getSession()`: may return null.
  - `requireUser()`: redirects to `/sign-in` when there's no session.
  - `requireOwner()`: returns 404 (not 403) to non-owners, so the admin area doesn't reveal itself.
- `proxy.ts` may redirect signed-out users away from `/admin` and `/account` as a convenience. The real check is `requireOwner()` / `requireUser()` in the page, layout **and** action.
- Server Actions get CSRF protection from Next.js, which compares Origin and Host. Don't disable it; set `serverActions.allowedOrigins` only if a second domain is added.

## 4. Database access (Supabase, D-03)

- RLS is **enabled on every table** in the migration that creates it. No table is ever reachable through the public key without a policy.
- Grant Data API access table by table, and only where a client needs it. Supabase has been moving new projects to require explicit Postgres `GRANT`s before tables appear in the Data API; check the current Supabase docs when creating the project, and never `GRANT ALL` to `anon` or `authenticated`.
- **The public (publishable/anon) key gets no insert access to `inquiries`.** The contact form saves through the server after spam checks; otherwise bots could skip Turnstile and rate limits by calling the database API directly.
- Policy sketch:
  - `is_owner()`: a `security definer` SQL function that checks `profiles.role = 'owner'` for `auth.uid()`.
  - `inquiries`, `messages`, `attachments`: a customer selects rows where the inquiry's `customer_id = auth.uid()`; the owner selects all.
  - `inquiry_notes`: owner only.
  - `posts`, `gallery_items`: anyone selects `published` rows; only the owner writes.
  - `consents`, `rate_limits`: server only (no client policies).
- The secret (service role) key is used only in server code, **after** the action has authenticated and validated the request. Never in a client component, never in the browser.
- Schema changes happen only through migrations in `supabase/migrations/`; nobody edits production by hand.
- Required tests: customer A can't read or write customer B's inquiry, message or attachment (testing.md §2).

## 5. Contact form and spam (D-06)

- **Cloudflare Turnstile**, verified server-side before anything is saved. The token is single-use.
- **Honeypot field**: a visually hidden input (`tabindex="-1"`, `autocomplete="off"`, hidden with CSS, not `type="hidden"`). If it's filled, return a fake success and store nothing.
- **Rate limits**: 5 per email per 24 h; 10 per hashed IP per hour. IPs are hashed with `IP_HASH_SALT`, never stored raw.
- `/api/page-view` allows 300 requests per hashed IP per hour, counted in server memory until a database exists. Each server instance counts separately, and War Room limits per key as well.
- Length limits on every field (name 100, email 254, phone 30, message 5000).
- **Don't send automatic confirmation emails to the address typed into the form** until rate limits are proven. Otherwise attackers can use our form to spam strangers. If added later, limit them to one per address per day.
- Email-header injection: strip CR/LF from anything placed in subject, From name or Reply-To.

## 6. File uploads (Phase 2 owner media, Phase 3 customer photos)

- Accept only JPEG, PNG and WebP, checked by **reading the file's actual bytes**, not its name or the browser's type label.
- Max 10 MB per file, 6 per message. Reject larger files before reading them fully.
- **Re-encode every image on the server** (e.g. with `sharp`): this strips EXIF, including GPS location, and neutralizes malformed files. Cap at 2560px.
- Random file names (UUIDs) in storage; the original name is kept only as escaped metadata.
- Customer photos go in a **private** bucket and are shown via signed URLs that expire in ≤ 10 minutes. Blog and gallery images go in a public bucket that only the owner can write to.
- No SVG uploads (they can carry scripts).

## 7. Rendering content safely

- React escapes text by default; keep it that way. Messages render as plain text.
- Blog Markdown renders through `react-markdown` (or equivalent) with **`rehype-sanitize`**. No raw HTML in posts. This applies to the owner's posts too: an owner account takeover shouldn't turn into script injection for visitors.
- Links in user content get `rel="noopener noreferrer nofollow ugc"`; external links open in the same tab unless there's a reason not to.
- JSON-LD is built with `JSON.stringify` from typed objects, with `<` escaped.

## 8. HTTP security headers

Set in `next.config.ts` `headers()` for all routes:

| Header | Value |
|---|---|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` (after the domain is final) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `X-Frame-Options` | `DENY` (also `frame-ancestors 'none'` in CSP) |
| `Content-Security-Policy` | Start with: `default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://<supabase-domain> https://*.google-analytics.com https://*.googletagmanager.com; font-src 'self'; connect-src 'self' https://<supabase-domain> https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com; frame-src https://challenges.cloudflare.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'` (Google domains for GA, D-07) |

`'unsafe-inline'` for scripts is a deliberate first step, because nonce-based CSP forces every page to render dynamically and would cancel out static pages and Cache Components. Revisit once Phase 3 adds customer content. Report-only first, then enforce.

## 9. Secrets and dependencies

- Secrets live in the hosting provider's environment settings and a local `.env.local` (gitignored). `.env.example` lists names only.
- Turn on GitHub secret scanning and push protection. CodeRabbit's secret scanning (gitleaks) stays on (coderabbit.md).
- Dependabot or Renovate for updates; apply security fixes for Next.js and React promptly. Next.js has had several critical advisories, including **Cache Components cache-leak and cache-poisoning fixes in September and November 2026**; this project has Cache Components on. Checked 2026-12-20: the November fixes shipped in 16.4.5, so 16.5.3 includes them. Also keep the host's Next.js adapter current.
- `npm audit --omit=dev` in CI; high or critical findings block merges unless documented.
- Owner's and developer's accounts (Google, including Google Analytics; GitHub; Vercel; Supabase; Resend; domain registrar): **2-step verification required**. The owner's Gmail receives every inquiry and is her sign-in identity.

## 10. Incident response (short version)

1. Contain: rotate the affected keys, revoke sessions, take the affected feature offline if needed (redeploy the previous version).
2. Find out what data was involved and whose.
3. Tell the owner the same day. If customer data was exposed, tell affected customers plainly and promptly. Get legal advice on notification duties (California has a breach notification law).
4. Fix the cause, add a test, write a short note in `docs/incidents/` (no personal data in it).

## 11. PR security checklist

- [ ] New Server Action or Route Handler: authenticates, authorizes, validates?
- [ ] New table or column: RLS enabled, policies written and tested?
- [ ] Any secret reachable from client code or logs?
- [ ] User content rendered without escaping or sanitizing?
- [ ] Uploads: type checked by bytes, size limits, re-encoded, private?
- [ ] New third-party script, font or request? (Update CSP and privacy-consent.md.)

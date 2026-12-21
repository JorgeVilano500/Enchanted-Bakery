# Deployment

Status: Draft v0.2 · Budget **Decided** ($0/month plus the domain) · Host Proposed (D-04) · Last updated 2026-12-17
Related: [architecture.md](architecture.md) §7 · [Security.md](Security.md) · [testing.md](testing.md)

## 1. Environments

| Environment | Where | Data | Who uses it |
|---|---|---|---|
| Local | `npm run dev` | Local Supabase (`supabase start`) with seed data | Developer |
| Preview | Netlify Deploy Preview per pull request | A separate free Supabase project ("dev") with seed data only. **Never production data** | Developer, owner (for approving visible changes) |
| Production | `main` branch | Production Supabase project, real customer data | Everyone |

Supabase's free plan allows 2 active projects: one for dev/preview, one for production.

## 2. Hosting and budget (D-04)

**Budget (Decided): $0 per month.** The only planned cost is the domain (about $10–20 a year).

| Service | Plan | Cost | Watch out for |
|---|---|---|---|
| Hosting | **Netlify Free** (Proposed) | $0 | 300 credits/month. On the free plan, extra credits can't be bought; if they run out, **the site pauses until the next cycle**. Production deploys, bandwidth, requests and compute use credits; check the current credit costs and keep an eye on the usage page |
| Database, auth, storage | Supabase Free (D-03) | $0 | **Pauses after 7 days of low database activity** (warning email first). Limited storage (about 500 MB database, 1 GB files) and no downloadable backups. See §5 |
| Email | Resend Free (D-05) | $0 | Daily and monthly send caps, far above this site's needs. **Needs a verified domain** to email anyone but yourself |
| Spam | Cloudflare Turnstile | $0 | — |
| Analytics | Google Analytics 4 (D-07) | $0 | Consent banner required (privacy-consent.md §5) |
| Code and CI | GitHub Free | $0 | Actions minutes limit on private repos (ample here) |
| Review | CodeRabbit | $0 if the free tier covers it | See coderabbit.md §2 |
| Domain (D-09) | Registrar of choice | **~$10–20/year** | Pick one with free WHOIS privacy (§3) |

**Why Netlify and not Vercel:** Vercel makes Next.js and supports it best, but **its free Hobby plan is for non-commercial use only**, and a bakery's business site is commercial. Netlify's free plan allows commercial projects, and Netlify lists Next.js 16 Cache Components as supported through its adapter.

**Why not Cloudflare (for now):** its free tier allows commercial use, but the OpenNext Cloudflare adapter has open bugs with Cache Components (which this project uses) as of late 2026.

**Fallback:** if Netlify's credits or its Next.js support become a problem, move to **Vercel Pro (~$20/month)**. Nothing in the code should be Netlify-specific, so the move only changes settings.

### 2.1 First task before building features: a hosting spike

Deploy the current starter app to Netlify and confirm:
1. The build succeeds with Next.js 16.5 and `cacheComponents: true`.
2. A `"use cache"` page with `cacheTag` updates after an `updateTag` call.
3. `proxy.ts` runs (Netlify documents some middleware/proxy limitations).
4. `next/image` works through Netlify's image CDN.
5. A Server Action can read env vars and reach Supabase.

Write down the results here. If any of these fail, revisit D-04 before building on it.

### 2.2 Using credits carefully

- Merging to `main` creates a production deploy, which costs credits. **Batch changes into fewer releases** (for example, merge to `main` at most a few times a week).
- Don't use Netlify Forms (we save inquiries ourselves, and form submissions cost credits).
- Set up usage alerts if Netlify offers them, and check usage monthly.

## 3. Domain and email setup (D-09: to buy)

1. **Buy the domain** from a registrar with **free WHOIS privacy**, which keeps the owner's name and home address out of the public domain record. Cloudflare Registrar (at cost) and Porkbun both include it. A name that matches her existing email handle is one option; the owner decides. Turn on auto-renew and 2-step verification.
2. Point DNS at Netlify; HTTPS is automatic. Pick `www` or the bare domain and redirect the other to it.
3. Add a sending subdomain for Resend (e.g. `mail.{domain}`), with **SPF, DKIM and DMARC** records. Start DMARC at `p=none`; move to `quarantine` once reports look clean.
4. `EMAIL_FROM = Enchanted Bakery <hello@{domain}>`; notifications set Reply-To to the customer.
5. Optional and free: forward `hello@{domain}` to the owner's Gmail (Cloudflare Email Routing or the registrar's forwarding).

Until the domain exists, the contact form can't email reliably. Keep it in "preview, not connected" mode (as in the boilerplate) or send only to the Resend account's own verified address.

## 4. Environment variables

The list lives in architecture.md §7. Set them in Netlify's UI, **scoped by deploy context**: production values only for Production; dev Supabase keys for Deploy Previews; `NEXT_PUBLIC_GA_MEASUREMENT_ID` only for Production. `.env.example` in git lists names only.

## 5. Database changes, keep-alive and backups

- Migrations live in `supabase/migrations/` (Supabase CLI) and run against the dev project first, then production.
- Every migration that creates a table also enables RLS and adds its policies (Security.md §4).
- Destructive changes (dropping or renaming a column) happen in two steps across two releases: stop using the column, then drop it.
- **Keep-alive (free plan):** real traffic may not reach the database for days, because public pages are cached. Add a GitHub Actions cron job that runs one small real query (e.g. reading a `heartbeat` row) once a day against production, since Supabase counts database activity, not just connections. Check Supabase's current terms first. Make sure pause-warning emails reach the developer.
- **Backups (free plan has none you can download):** a weekly GitHub Actions job runs `pg_dump`, **encrypts** the file (e.g. with `age`), and stores it somewhere private with 30-day retention. **Test a restore once before launch.** Storage files (photos) need a separate occasional copy.

## 6. Release flow

1. Branch, then open a PR. CI runs (testing.md §4) and CodeRabbit reviews (coderabbit.md).
2. Netlify builds a Deploy Preview; the developer checks it. For visible changes, **the owner approves the preview link**.
3. Merge to `main`, which deploys production automatically (batch merges, §2.2).
4. Smoke check: home loads, contact form submits (to a test address), consent banner appears, no errors in the function logs.
5. **Rollback:** in Netlify, publish the previous production deploy (instant), then fix forward. Roll back database migrations only with a written plan.

## 7. Monitoring

- Netlify function logs and the usage page (credits).
- Free uptime ping (Better Stack or UptimeRobot) on `/` and `/contact` every 5 minutes, alerting the developer.
- Supabase pause-warning emails go to the developer.
- Resend dashboard for bounces and spam complaints.
- Optional error tracking (e.g. Sentry's free tier) only with personal-data scrubbing on and session replays off.

## 8. SEO setup

- `app/sitemap.ts` (public routes plus published posts and gallery items), `app/robots.ts` (block `/admin`, `/account`, `/sign-in`), canonical URLs from `NEXT_PUBLIC_SITE_URL`.
- Open Graph images per page (`opengraph-image.tsx` in brand colors).
- Structured data: `Bakery` (LocalBusiness) with **only true facts**: name, email, phone, service area. No street address unless the owner wants it public. `BlogPosting` for posts.
- Register with Google Search Console. Suggest the owner set up a Google Business Profile (outside this codebase).

## 9. Launch checklist (Phase 1)

- [ ] Hosting spike results recorded (§2.1)
- [ ] Next.js on a patched 16.x release (Security.md §9)
- [ ] Domain live on HTTPS, WHOIS privacy on; the other variant (`www` or bare) redirects
- [ ] **Privacy Policy published** and linked in the footer, including the Google Analytics section (privacy-consent.md §8)
- [ ] Consent banner: GA loads only after Accept; Decline and GPC load nothing from Google; "Cookie settings" reopens it
- [ ] GA4 property configured: 2-month retention, Signals off, ads features off, internal traffic filtered
- [ ] Contact form end to end in production: saved, owner email arrives (not in spam), Reply-To works, failure path tested
- [ ] Turnstile and rate limits active; honeypot tested
- [ ] Security headers present, CSP includes the GA domains (check with securityheaders.com)
- [ ] Supabase keep-alive job and weekly encrypted backup running; one restore tested
- [ ] Ivy and piping-bag assets in `public/images/`; favicon replaced with brand art
- [ ] All placeholder copy and photos still clearly marked, or replaced with the owner's
- [ ] axe clean; Lighthouse mobile ≥ 90 performance, 100 accessibility
- [ ] No unexpected third-party requests before consent (check the browser's Network tab)
- [ ] 2-step verification on every account (registrar, Netlify, Supabase, Resend, GitHub, owner's Google)
- [ ] Sitemap submitted to Search Console
- [ ] Owner has walked through the site on her own phone and approved it

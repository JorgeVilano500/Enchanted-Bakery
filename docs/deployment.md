# Deployment

Status: Draft v0.3 · Host **Decided**: Vercel (D-04) · Vercel plan **Open** (§2) · Last updated 2027-01-02
Related: [architecture.md](architecture.md) §7 · [Security.md](Security.md) · [testing.md](testing.md)

## 1. Environments

| Environment | Where | Data | Who uses it |
|---|---|---|---|
| Local | `npm run dev` | Local Supabase (`supabase start`) with seed data | Developer |
| Preview | Vercel Preview Deployment per pull request | A separate free Supabase project ("dev") with seed data only. **Never production data** | Developer, owner (for approving visible changes) |
| Production | `main` branch | Production Supabase project, real customer data | Everyone |

Supabase's free plan allows 2 active projects: one for dev/preview, one for production.

## 2. Hosting and budget (D-04)

**Host (Decided 2026-12-20): Vercel**, connected to the GitHub repo.

> ⚠️ **Plan (Open).** Vercel's Terms of Service say the free Hobby plan may be used only for "personal or non-commercial use" (checked 2026-12-20), and that Vercel may remove Hobby deployments with or without notice. A bakery's business site is commercial. Before the site is announced as the bakery's real site, either move to **Vercel Pro (about $20/month)**, which breaks the $0 budget, or move to a host whose free plan allows commercial use, such as Netlify. The developer and owner decide. Nothing in the code is Vercel-specific, so moving only changes settings.

**Budget (Decided): $0 per month** apart from the domain (about $10–20 a year).

| Service | Plan | Cost | Watch out for |
|---|---|---|---|
| Hosting | Vercel Hobby, for now | $0 | Non-commercial use only (above). Monthly limits include 100 GB of traffic and 5,000 image transformations; a site that goes over can be paused |
| Database, auth, storage | Supabase Free (D-03) | $0 | **Pauses after 7 days of low database activity** (warning email first). Limited storage (about 500 MB database, 1 GB files) and no downloadable backups. See §5 |
| Email | Resend Free (D-05) | $0 | Daily and monthly send caps, far above this site's needs. **Needs a verified domain** to email anyone but yourself |
| Spam | Cloudflare Turnstile | $0 | — |
| Analytics | Google Analytics 4 (D-07) | $0 | Consent banner required (privacy-consent.md §5) |
| Code and CI | GitHub Free, public repo | $0 | Everything in the repo is visible to anyone. Never commit secrets or customer data |
| Review | CodeRabbit | $0 for public repos | See coderabbit.md §2 |
| Domain (D-09) | Registrar of choice | **~$10–20/year** | Pick one with free WHOIS privacy (§3) |

Cloudflare hosting was ruled out in December 2026: its OpenNext adapter had open bugs with Cache Components, which this project uses.

## 3. Domain and email setup (D-09: to buy)

1. **Buy the domain** from a registrar with **free WHOIS privacy**, which keeps the owner's name and home address out of the public domain record. Cloudflare Registrar (at cost) and Porkbun both include it. A name that matches her existing email handle is one option; the owner decides. Turn on auto-renew and 2-step verification.
2. Add the domain in the Vercel project and point DNS at it; HTTPS is automatic. Pick `www` or the bare domain and redirect the other to it.
3. Add a sending subdomain for Resend (e.g. `mail.{domain}`), with **SPF, DKIM and DMARC** records. Start DMARC at `p=none`; move to `quarantine` once reports look clean.
4. `EMAIL_FROM = Enchanted Bakery <hello@{domain}>`; notifications set Reply-To to the customer.
5. Optional and free: forward `hello@{domain}` to the owner's Gmail (Cloudflare Email Routing or the registrar's forwarding).

Until the domain exists, the contact form can't email reliably. Keep it in "preview, not connected" mode (as in the boilerplate) or send only to the Resend account's own verified address.

## 4. Environment variables

The list lives in architecture.md §7. The homepage needs none: `NEXT_PUBLIC_SITE_URL` is optional until the domain is bought (architecture.md §7). Set them in Vercel (Settings → Environment Variables), **scoped by environment**: production values only for Production; dev Supabase keys for Preview; `NEXT_PUBLIC_GA_MEASUREMENT_ID` only for Production. `.env.example` in git lists names only.

**War Room page stats (D-20).** Set these in Vercel for **Production only**, and never with a `NEXT_PUBLIC_` prefix. Publish the Privacy Policy section on page stats before adding the key.

| Name | Value |
|---|---|
| `WAR_ROOM_INGEST_KEY` | The key War Room gives you. Without it, nothing is sent |
| `IP_HASH_SALT` | Any long random value |
| `WAR_ROOM_INGEST_URL` | Leave unset, unless War Room's address changes |
| `WAR_ROOM_TRACK_IN_DEV` | Leave unset in Vercel. `1` in `.env.local` sends test views, which then show up in the real stats |

Redeploy after changing them. If views don't arrive, look for `[war-room] page view not recorded` in the Vercel logs: 401 means the key is wrong, and 404 means War Room hasn't deployed its endpoint.

## 5. Database changes, keep-alive and backups

- Migrations live in `supabase/migrations/` (Supabase CLI) and run against the dev project first, then production.
- Every migration that creates a table also enables RLS and adds its policies (Security.md §4).
- Destructive changes (dropping or renaming a column) happen in two steps across two releases: stop using the column, then drop it.
- **Keep-alive (free plan):** real traffic may not reach the database for days, because public pages are cached. Add a GitHub Actions cron job that runs one small real query (e.g. reading a `heartbeat` row) once a day against production, since Supabase counts database activity, not just connections. Check Supabase's current terms first. Make sure pause-warning emails reach the developer.
- **Backups (free plan has none you can download):** a weekly GitHub Actions job runs `pg_dump`, **encrypts** the file (e.g. with `age`), and stores it somewhere private with 30-day retention. **Test a restore once before launch.** Storage files (photos) need a separate occasional copy.

## 6. CI/CD and release flow

GitHub Actions checks the code (`.github/workflows/ci.yml`); Vercel's GitHub integration deploys it. No Vercel tokens or secrets are stored in GitHub, and no `vercel.json` is needed.

| Event | GitHub Actions | Vercel |
|---|---|---|
| Pull request opened or updated | Lint, types, unit tests, build, end-to-end tests, vulnerability audit | Builds a preview and links it on the PR |
| Merge or push to `main` | Same checks | Builds production, then releases it once the check passes (with §6.1 set up) |

Node is pinned to 24.x by `engines.node` in `package.json`, and both services read it from there. Without the pin, Vercel would use its default (26.x as of December 2026).

Run the same checks locally with `npm run check`.

### 6.1 One-time setup

1. In Vercel, import the GitHub repo. It detects Next.js; keep the defaults.
2. In GitHub (Settings → Rules → Rulesets), add a rule for `main`: require a pull request, and require the status check **Lint, types and build**. This stops broken code from reaching `main`.
3. In Vercel (Settings → Build and Deployment → Deployment Checks), add the GitHub check **Lint, types and build**. Vercel then holds each production deployment off the custom domain until that check passes.

The check can be selected in steps 2 and 3 only after CI has run once. Both settings find it by name, so renaming the job in `ci.yml` means updating both.

### 6.2 Releasing a change

1. Branch, then open a PR. CI runs and CodeRabbit reviews (coderabbit.md).
2. Check the preview link. For visible changes, **the owner approves the preview**.
3. Merge to `main`, which deploys production.
4. Smoke check: home loads, no errors in the logs. Once they exist: the contact form submits (to a test address) and the consent banner appears.
5. **Rollback:** in Vercel, use Instant Rollback to return to the previous production deployment, then fix forward. Roll back database migrations only with a written plan.

## 7. Monitoring

- Vercel runtime logs and the usage page.
- War Room, the developer's dashboard, pings `/api/health` every 30 minutes and posts a Notion comment if it fails. It reads the address from the "Live site" line in `PROJECT_OVERVIEW.md`: update that line when the domain changes, then upload the file to War Room again.
- Free uptime ping (Better Stack or UptimeRobot) on `/` and `/contact` every 5 minutes, alerting the developer.
- Supabase pause-warning emails go to the developer.
- Resend dashboard for bounces and spam complaints.
- Optional error tracking (e.g. Sentry's free tier) only with personal-data scrubbing on and session replays off.

## 8. SEO

What the code does is described in architecture.md §12. The steps below happen outside the code. None of them guarantees a ranking.

### 8.1 Owner checklist

**The facts so far (PRD Q-01, Q-02):** she delivers around the Bay Area. Naming real cities later would help local searches. The site shows no street address, and none is needed for a delivery business.

**Google Search Console** (can start now; repeat for the real domain)
- [ ] Add the site. With the `.vercel.app` address, choose "URL prefix", then "HTML tag", and put the code in `GOOGLE_SITE_VERIFICATION` in Vercel and redeploy. With a real domain, choose "Domain" and add the DNS record instead
- [ ] Submit `https://{domain}/sitemap.xml`
- [ ] Inspect the homepage URL and request indexing
- [ ] After two weeks, check for indexing problems and see which searches show the site

**Google Business Profile** (the biggest single step for local searches)
- [ ] Check that the bakery meets Google's eligibility rules, then create or claim the profile with the exact name "Enchanted Bakery"
- [ ] Set it up as a service-area business. Google may ask for her address to verify her; keep it hidden from the public profile
- [ ] Add only confirmed service areas, hours, phone and the website link
- [ ] Add real photos of her own work; ask real customers for reviews, and never write or buy them

### 8.2 After each launch or domain change

- [ ] Set `NEXT_PUBLIC_SITE_URL` in Vercel (Production) to the final `https://` address and redeploy
- [ ] View the page source: the canonical link and `og:image` use that address
- [ ] Paste the link into Facebook's Sharing Debugger and a real chat. Apps cache old previews, so a changed image can take time to appear
- [ ] Test "Share this page" on a real iPhone and a real Android phone

## 9. Launch checklist (Phase 1)

- [ ] Vercel plan decided (§2)
- [ ] CI is a required check on `main`, and a Vercel Deployment Check (§6.1)
- [ ] Next.js on a patched 16.x release (Security.md §9)
- [ ] Domain live on HTTPS, WHOIS privacy on; the other variant (`www` or bare) redirects
- [ ] **Privacy Policy published** and linked in the footer, including the Google Analytics section (privacy-consent.md §8)
- [ ] Cookie banner wording approved, and War Room page stats described in the Privacy Policy before the key is added (§4)
- [ ] Consent banner: GA loads only after Accept; Decline and GPC load nothing from Google; "Cookie settings" reopens it
- [ ] GA4 property configured: 2-month retention, Signals off, ads features off, internal traffic filtered
- [ ] Contact form end to end in production: saved, owner email arrives (not in spam), Reply-To works, failure path tested
- [ ] Turnstile and rate limits active; honeypot tested
- [ ] Security headers present, CSP includes the GA domains (check with securityheaders.com)
- [ ] Supabase keep-alive job and weekly encrypted backup running; one restore tested
- [ ] Ivy and piping-bag assets in `public/images/`
- [ ] All placeholder copy and photos still clearly marked, or replaced with the owner's
- [ ] axe clean; Lighthouse mobile ≥ 90 performance, 100 accessibility
- [ ] No unexpected third-party requests before consent (check the browser's Network tab)
- [ ] 2-step verification on every account (registrar, Vercel, Supabase, Resend, GitHub, owner's Google)
- [ ] SEO steps done (§8.1 and §8.2)
- [ ] Share images regenerated from the final design (architecture.md §12)
- [ ] Owner has walked through the site on her own phone and approved it

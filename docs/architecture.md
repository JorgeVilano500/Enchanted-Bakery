# Architecture

Status: Draft v0.1 · Last updated 2027-01-02
Related: [code_style.md](code_style.md) · [Security.md](Security.md) · [customer-accounts.md](customer-accounts.md) · [deployment.md](deployment.md)

## 1. Stack

| Layer | Choice | Status |
|---|---|---|
| Framework | Next.js **16.5.3**, App Router, Turbopack | **Decided** (installed) |
| UI | React **19.3.1** | **Decided** (installed) |
| Language | TypeScript 5, `strict: true` | **Decided** (installed) |
| Styling | Tailwind CSS **4.3.3** (CSS-first config, loaded via `@tailwindcss/turbopack`) mapped to the design tokens | **Decided** (installed) / mapping Proposed (D-13) |
| Lint | ESLint 10 with `eslint-config-next` core-web-vitals and TypeScript configs; run `eslint`, not `next lint` | **Decided** (installed) |
| Fonts | `next/font/google`: Caveat Brush, Kaushan Script, Dancing Script, Nunito (self-hosted at build) | **Decided** (design) |
| Validation | Zod **4.6.7** | Proposed (D-14), installed |
| Database, auth, files | Supabase: Postgres, Auth, Storage (free plan to start) | **Decided** (D-03) |
| Blog authoring | Built-in owner admin; posts stored as Markdown in Supabase | **Decided** (D-02) |
| Email | Resend (free tier) | Proposed (D-05) |
| Spam | Cloudflare Turnstile, honeypot, rate limits | Proposed (D-06) |
| Analytics | War Room page stats (built, D-20) and Google Analytics 4 (planned, D-07), both only after cookie consent | **Decided** |
| Hosting | Vercel, deployed from GitHub | **Decided** (D-04); plan Open |
| Languages | English; Spanish-ready (§10) | **Decided** (D-08) |
| 3D | Three.js, later, decorative only (§9) | Not yet |

`next.config.ts` already sets `cacheComponents: true`, `partialPrefetching: true` and `experimental.agentFeedback: true`. Keep them. Don't remove or add config flags without saying why in the PR.

### Note for AI models

Next.js 16.5 and React 19.3 may be newer than your training data. Before using an API you aren't sure about, check the official Next.js docs for version 16. If `node_modules/next/dist/docs/` exists, read the relevant guide there. Specifically:

- **Use** the App Router only. No `pages/`, `getServerSideProps`, `getStaticProps` or `next/router`.
- **`proxy.ts`** replaces `middleware.ts` in Next.js 16 (export a function named `proxy`). It's for redirects and coarse gating only, never the only auth check (Security.md §3).
- **`params` and `searchParams` are Promises**: `const { slug } = await params`. Use the global `PageProps<'/blogs/[slug]'>` and `LayoutProps<'/'>` helper types.
- **Cache Components is on.** Cache with the `"use cache"` directive plus `cacheLife()` and `cacheTag()` from `next/cache`. Invalidate with `updateTag()` (inside Server Actions) or `revalidateTag(tag, profile)`. Don't use the legacy segment exports `dynamic`, `revalidate` or `fetchCache`.
- With Cache Components, reading runtime data (`cookies()`, `headers()`, `searchParams`, the signed-in user) must happen inside a `<Suspense>` boundary, or the build fails.
- Forms use Server Actions with React 19 `useActionState` / `useFormStatus`.

## 2. Rendering and caching by route

| Route | Rendering | Cache / invalidation |
|---|---|---|
| `/`, coming-soon pages, `/contact` shell | Static (prerendered) | Rebuilt on deploy |
| `/blogs`, `/blogs/[slug]`, `/product-history` | Static shell with `"use cache"` data | `cacheTag('posts')`, `cacheTag('post:<slug>')`, `cacheTag('gallery')`; the owner's publish/edit actions call `updateTag` |
| `/api/health` | Dynamic, per request, public (uptime check, deployment.md §7) | Never cached (`no-store`) |
| `/api/page-view` | Dynamic, `POST` only, same-origin requests only (§11) | Never cached |
| `/admin/**` | Dynamic, per request, behind auth | Never cached |
| `/account/**` | Dynamic, per request, behind auth | Never cached |

**Never put anything user-specific inside `"use cache"`.** Cached output is shared by every visitor.

Client components (`'use client'`) only where interaction needs them: `DesignsCarousel`, `ContactForm`, the active-link part of `SiteHeader` (needs `usePathname`), admin editors, the message composer. Keep these components small, so pages stay server-rendered.

## 3. Folder structure (target)

Follows the boilerplate's suggested structure, extended for later phases. Create folders when the work needs them, not ahead of time.

```
app/
  layout.tsx                  <html>, fonts (next/font), globals.css, metadata defaults
  globals.css                 :root tokens + Tailwind @theme mapping + base styles
  not-found.tsx               404 in coming-soon style
  sitemap.ts  robots.ts       built from content/en/seo.ts (§12)
  favicon.ico  icon.png  apple-icon.png   brand icons (design_system.md §10)
  (site)/                     public pages, wrapped in SiteHeader + SiteFooter
    layout.tsx
    page.tsx                  Home: <Hero/> <DesignsCarousel/> <StorySection/> <ContactCta/>
    api/health/route.ts       uptime check for War Room (deployment.md §7)
    api/page-view/route.ts    passes page views on to War Room (§11)
    contact/page.tsx
    contact/actions.ts        submitInquiry (Server Action)
    product-history/page.tsx  <ComingSoon/> until Phase 2
    about/page.tsx            <ComingSoon/> until Phase 2
    blogs/page.tsx            <ComingSoon/> until Phase 2
    blogs/[slug]/page.tsx     Phase 2
    blogs/rss.xml/route.ts    Phase 2
    faq/page.tsx  privacy-policy/page.tsx  delivery-process/page.tsx
  (auth)/sign-in/page.tsx     Phase 2–3
  (admin)/admin/              Phase 2, owner only; layout calls requireOwner()
  (account)/account/          Phase 3, customers; layout calls requireUser()
components/                   each with a co-located *.module.css (code_style.md §5)
  Built (homepage): SiteHeader (+ NavLinks, client)  SiteFooter  Wordmark (+ MiniLogo)
                    IvyCorners  PhotoPlaceholder  TreatIcon  Button (+ ButtonGroup)  Hero
                    DesignsSection (+ DesignsCarousel, client)  StorySection  ContactCta
                    ShareButton (client)  JsonLd
                    ContactDetails (until ContactForm)  ComingSoon
                    ConsentBanner  CookieSettingsButton  PageViewTracker (all client)
  Planned:          ContactForm  Analytics
  blog/  gallery/  admin/  account/      (later phases)
content/
  en/                         ALL user-facing copy, typed (replaces the boilerplate's data/ folder; §10)
    designs.ts                { id, icon, title, description, image? }[]
    pages.ts                  coming-soon pages: path, title, message
    seo.ts                    PublicPage[]: search and share details for every finished page
    consent.ts                cookie banner wording
    home.ts  contact.ts  common.ts  emails.ts
lib/
  contact.ts                  public email and phone constants
  carousel.ts                 pure position math (unit-tested)
  siteUrl.ts                  site origin and absoluteUrl()
  pageMetadata.ts             PublicPage → Next.js Metadata
  sharePage.ts                browser-side sharing and its fallbacks
  structuredData.ts           homepage JSON-LD
  analyticsConsent.ts         browser-side consent choice (§11)
  pageView.ts                 browser-side page-view sender
  externalOrigin.ts           cuts a referrer down to its site address
  rateLimit.ts                in-memory, per-visitor limit (server only)
  warRoom.ts                  sends page views to War Room (server only)
  validation/                 Zod schemas shared by form and action
  db/                         server-only database clients
  auth/                       getSession, requireUser, requireOwner
  email/                      send helpers and templates
public/images/                ivy-tl.png, ivy-br.png, piping.png, photos
public/share/                 generated share images, two per page (§12)
scripts/share-images.mjs      generates them
supabase/migrations/          SQL migrations (Supabase CLI)
tests/e2e/                    Playwright specs
docs/                         these docs
```

The six coming-soon routes are separate folders (not one `[slug]` catch-all), so each can be replaced on its own.

## 4. Key flows

### 4.1 Contact form submission (Phase 1)

```
ContactForm (client) ──form action──▶ submitInquiry (Server Action, contact/actions.ts)
  1. Parse FormData with the shared Zod schema        → field errors? return { ok:false, fieldErrors }
  2. Honeypot filled?                                 → pretend success, store nothing, log a counter
  3. Verify Turnstile token with Cloudflare           → fail? return { ok:false, error }
  4. Rate limit (per email + per hashed IP)           → over? return { ok:false, error }
  5. INSERT inquiry (status 'new')                    → fail? return { ok:false, error } with email/phone fallback
  6. Send owner notification (Reply-To: customer)     → fail? log it; the inquiry is still saved
  7. return { ok:true }                               → only now does the UI show "Thanks"
```

### 4.2 Owner publishes a post (Phase 2)

Admin editor, then a Server Action: `requireOwner()`, validate, upsert the post, `updateTag('posts')` and `updateTag('post:<slug>')`. The public page updates on the next request.

### 4.3 Customer message (Phase 3)

See customer-accounts.md §5. Server Action: `requireUser()`, confirm the user owns the inquiry, insert the message, then notify the owner (batched).

## 5. Data model (Proposed; Supabase Postgres, D-03)

Postgres. All tables have `id uuid primary key default gen_random_uuid()`, `created_at timestamptz default now()`, and `updated_at` where rows change. Row Level Security is **on for every table** (Security.md §4).

| Table | Phase | Columns (besides id and timestamps) |
|---|---|---|
| `profiles` | 2 | `user_id` (auth user, unique), `role` (`owner` \| `customer`), `full_name`, `phone`, `blocked_at` |
| `inquiries` | 1 | `customer_id` (nullable auth user ID, filled when a signed-in customer claims it in Phase 3), `name`, `email` (stored lowercase), `phone`, `date_needed` (date), `treat` (enum: `custom_cake`, `cookies`, `cupcakes`, `stuffed_conchas`, `assortment`), `message` (≤ 5000 chars), `status` (enum: `new`, `replied`, `quoted`, `booked`, `completed`, `declined`, `cancelled`), `archived_at`, `last_activity_at` |
| `inquiry_notes` | 2 | `inquiry_id`, `body`. Owner-only private notes |
| `messages` | 3 | `inquiry_id`, `author_user_id`, `author_role`, `body` (≤ 5000), `read_by_owner_at`, `read_by_customer_at` |
| `attachments` | 3 | `inquiry_id`, `message_id`, `storage_path`, `mime_type`, `byte_size`, `width`, `height`, `uploaded_by` |
| `posts` | 2 | `slug` (unique per locale), `locale` (default `'en'`), `title`, `excerpt`, `body_md`, `cover_path`, `cover_alt`, `tags` (text[]), `status` (`draft` \| `published`), `published_at`, `seo_title`, `seo_description` |
| `gallery_items` | 2 | `title`, `category`, `description`, `image_path`, `image_alt`, `made_on`, `featured`, `sort_order`, `published` |
| `consents` | 1 | `email`, `user_id` (nullable), `purpose` (`photo_feature` \| `marketing_email`), `granted` (bool), `policy_version`, `source` |
| `rate_limits` | 1 | `key` (e.g. `inquiry:email:<hash>`), `window_start`, `count` |

Storage buckets: `public-media` (blog and gallery images; public read; owner write) and `inquiry-attachments` (private; signed URLs only; Phase 3).

## 6. Server-side conventions

- Every mutation is a Server Action (or a Route Handler for webhooks/RSS). It runs these steps in order: **authenticate, authorize, validate, act, invalidate cache, return a typed result**. See the pattern in code_style.md §4.
- Database and email clients live in `lib/` modules that start with `import 'server-only'`.
- Server Actions are public HTTP endpoints. Anyone can call them with any input, so each one checks auth and input itself.
- Errors the user can fix come back as `{ ok: false, … }`. Unexpected errors are logged without personal data, and the user sees a generic message.

## 7. Environment variables (Proposed)

| Name | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | build | **In use.** Origin for canonical URLs, share links, sitemap and structured data, with `https://`. Optional: when unset, Vercel's own `VERCEL_PROJECT_PRODUCTION_URL` is used, then `http://localhost:3000`. Set it once the domain is bought (D-09), then redeploy |
| `GOOGLE_SITE_VERIFICATION` | build | **In use, optional.** Google Search Console's "HTML tag" code. Adds the verification tag to every page |
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | client + server | Public key (RLS-restricted); older projects call it the "anon" key |
| `SUPABASE_SECRET_KEY` | **server only** | Bypasses RLS. Used only after the server has validated the request; older name "service_role" |
| `RESEND_API_KEY` | **server only** | Sends email |
| `EMAIL_FROM` | server | e.g. `Enchanted Bakery <hello@{domain}>` (needs D-09) |
| `INQUIRY_NOTIFY_TO` | server | Owner's inbox for notifications |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | client | Turnstile widget |
| `TURNSTILE_SECRET_KEY` | **server only** | Turnstile verification |
| `IP_HASH_SALT` | **server only** | **In use.** Hash IPs for rate limiting; raw IPs are never stored. Without it, each server uses its own random salt |
| `WAR_ROOM_INGEST_KEY` | **server only** | **In use.** Lets this site send page views to War Room. Without it, nothing is sent |
| `WAR_ROOM_INGEST_URL` | **server only** | **In use, optional.** Replaces War Room's default address |
| `WAR_ROOM_TRACK_IN_DEV` | **server only** | **In use, optional.** `1` sends views from outside production, for testing |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | client | Google Analytics 4 ID (`G-…`). Unset in local and preview, so those environments never send analytics |

Rules: only `NEXT_PUBLIC_*` values reach the browser, so a secret never gets that prefix. `.env.example` in git lists the names in use, without values; every other `.env*` file is gitignored.

## 8. Images and media

- Use `next/image` for all photos, with explicit `sizes` and real `alt` text. Configure `images.remotePatterns` for the storage domain.
- The owner uploads originals. The server re-encodes them to WebP/JPEG at 2560px max on the longest side and strips EXIF data, including GPS (Security.md §6).
- Decorative art (ivy, piping bag) gets `alt=""`.

## 9. Three.js (later)

Decorative only: sparkles, floating sprinkles and the like. Never put content, navigation or text inside a canvas. Load it with a dynamic import in a small client component, mark it `aria-hidden`, skip it entirely under `prefers-reduced-motion` and on low-power devices, and keep it out of the LCP path. Needs a decision log entry before it's added.

## 10. Spanish-ready (D-08)

English only at launch, but nothing should need a rewrite when Spanish arrives:

- **All user-facing copy lives in `content/en/`** as typed `as const` modules: page text, form labels and errors, carousel cards, coming-soon messages, email templates. Components import copy from there; they don't hard-code sentences. Spanish later adds `content/es/` with the same types, so a missing translation is a type error.
- Format dates and numbers with `Intl.DateTimeFormat` / `Intl.NumberFormat` and a `locale` argument (today always `'en-US'`), never by hand.
- `<html lang="en">` comes from one place (the root layout).
- Database: `posts` gets a `locale` column (default `'en'`) from the start. Gallery translations are decided later.
- URL plan when Spanish ships: English URLs stay unprefixed (`/contact`); Spanish lives under `/es/...`. Routes move under `app/[lang]/`, and `proxy.ts` rewrites unprefixed paths to `en` internally, with `hreflang` alternates added. **Don't build this now**; just don't block it.
- No i18n library until Spanish work starts.

## 11. Analytics (D-07, D-20)

**War Room page stats (built).** `PageViewTracker` posts each page once to `/api/page-view`, only while consent is Accept. The route answers 204 straight away, whatever happens, and sends the view to War Room in `after()`. It drops anything that isn't from our own pages, is over the limit or fails validation. Failures are logged by status only and never retried. What is sent: privacy-consent.md §2 and §5.4.

**Google Analytics (planned).**

- Google Analytics 4 via a small client component (`components/Analytics.tsx`), rendered **only when consent is granted** (privacy-consent.md §5). Use `@next/third-parties/google` or `next/script`. Nothing from Google loads before Accept.
- Rendered only on public pages, never in `/admin`, `/account` or `/sign-in`.
- Events: automatic page views; `generate_lead` after an inquiry is saved (parameter: `treat` only); `contact_click` on `mailto:`/`tel:` links; `cta_click` on blog "Order something like this". **Never send names, emails, phones, message text or inquiry IDs to GA.**
- Skipped entirely when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is unset (local, preview, tests).

## 12. SEO and sharing (FR-G4, FR-G8)

`content/en/seo.ts` is the single source. Each finished page has one `PublicPage` entry, and everything else reads it:

- **Metadata**: the page exports `metadata = pageMetadata(page)`.
- **Sitemap**: lists exactly the pages in `publicPages`. No `lastmod`, because we don't track real edit dates.
- **Robots**: allows everything. Add `/admin`, `/account` and `/sign-in` as disallowed when they ship. Vercel already sends `noindex` on preview deployments.
- **Coming-soon pages** use `comingSoonMetadata()`: `noindex`, not in the sitemap, and the homepage's preview image.
- **Structured data**: `WebSite` and `Bakery` on the homepage, and the same `Bakery` with email and phone on the contact page. Each states only facts its own page shows. `areaServed` is the San Francisco Bay Area (Q-01), spelled out because other regions share the name. No address is published; a future admin setting will control that (D-19, PRD FR-A5). Google's local-business results require an address, so this data alone doesn't qualify for them.

**Sharing.** `ShareButton` reads the current page's own tags (`og:title`, `og:description`, canonical link, and `<meta name="share-screenshot">`), so new pages need no changes to it. It downloads the screenshot when the button is about to scroll into view, and only if the browser can share files. It never waits for the download after a tap: Safari refuses to open the share sheet once other async work has run. For the same reason, a refused image can't be followed by a link-only share in the same tap, because each share attempt uses up the tap.

**Two images per page**, both made from the real page by `npm run share:images`:

| File | Size | Used for |
|---|---|---|
| `public/share/<page>-card.jpg` | 1200×630 | Link previews. Homepage: wordmark, delivery line and the four treats. Contact: the real page section |
| `public/share/<page>-screenshot.jpg` | 1170×1560 | Attached by the share button. The top of the page on a phone |

They are static files and **don't update themselves**. After a visible change to the top of a page, run `npm run build && npm start`, then `npm run share:images` in a second terminal, and commit the result. If a card changed, raise its `?v=` number in `seo.ts`: chat apps cache preview images by address. The script turns on Global Privacy Control to keep the cookie banner out of the pictures. It uses the `playwright` package; run `npx playwright install chromium` once first.

**Adding a public page**: add its entry to `seo.ts`, export its metadata, add its card layout to `composeCard` in the script, and generate its images. Blog posts will need `BlogPosting` data and a way to make images without this script, because the owner publishes them without the developer (D-02).

## 13. Open questions

- D-05: Resend (proposed) or another email provider?
- D-06: Turnstile (proposed) or another bot check?

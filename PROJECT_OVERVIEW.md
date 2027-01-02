# Enchanted Bakery — Project Overview

_Last updated: 2027-01-02_

**Live site:** https://enchanted-bakery-alpha.vercel.app

**Repository:** https://github.com/JorgeVilano500/Enchanted-Bakery

## What this is

Enchanted Bakery is the website for a one-person custom bakery that delivers around the San Francisco Bay Area. It shows off custom cakes, cookies, cupcakes and stuffed conchas, and gives visitors an easy way to get in touch about an order. The homepage and contact page are built; an inquiry form, a blog and a gallery of past work come next. The site takes no payments.

## Tech stack

- Next.js 16.5.3 — App Router with Turbopack and Cache Components
- React 19.3.1 — Server Components by default
- TypeScript 5 — strict mode
- Tailwind CSS 4.3 — design tokens, with CSS Modules for the designed components
- Vercel — hosting, with Speed Insights for page speed
- GitHub Actions — lint, type, test, build and dependency checks on every pull request and on `main`
- Vitest 5 and Playwright 1.62 — unit and browser tests; Playwright also makes the share images
- Zod 4 — checks data sent to the server
- Supabase — chosen for the database, sign-in and file storage, but not installed yet

## Project structure

```
app/(site)/       public pages: home, contact and six "Coming soon" pages
app/(site)/api/   /api/health, the uptime check, and /api/page-view, which passes page views to War Room
app/              root layout, global styles, icons, sitemap and robots rules
components/       UI, each with its own CSS Module
content/en/       all user-facing copy, kept separate so Spanish can be added
lib/              contact details, page metadata, structured data, sharing, carousel math, consent, page views
tests/e2e/        browser tests
public/           decorative art and generated share images
scripts/          share image generator
docs/             product, architecture, design, security, privacy, testing and deployment guides
```

## Current status

**Built and working:**
- Homepage with hero, designs carousel, story section and contact call to action, in light and dark mode.
- Contact page with email, phone and a button that opens an email with the order questions filled in.
- Search metadata, sitemap, robots rules, structured data and link preview images for each page.
- A "Share this page" button that can share a picture of the page.
- A public health check at /api/health for War Room's uptime pings; it confirms the web server answers, and there is no database to check yet.
- A cookie banner with a "Cookie settings" link in the footer; its look and wording still need the owner's approval.
- Page-view reporting to War Room, sent only after a visitor accepts; it stays off until the key is added in Vercel.

**Coming soon pages:** Product History, My Story, Blogs, FAQ, Privacy Policy and Delivery Process. They're kept out of search results until they have real content.

**Not built yet:** the inquiry form, Google Analytics, the blog and its admin page, the gallery, a branded 404 page, and customer accounts with message threads.

**Placeholders:**
- The hero and story sections have drawings where a cake photo and a photo of the baker will go.
- The four design cards use drawings and placeholder descriptions, and the page says so.
- The ivy and piping-bag art was rebuilt from a screenshot until the original files arrive.

**Tests:** 55/55 tests passing on 2027-01-02: unit tests for page-view reporting, and browser tests for the cookie banner on desktop and phone sizes. They run on every pull request, along with lint, types, the build and a dependency audit.

**Waiting on decisions:**
- The hosting plan, because Vercel's free plan doesn't allow business use and the budget is $0 a month.
- The domain name, which has to be bought before the site can send email reliably.
- Content from the owner: photos, lead times, delivery area, allergen wording and social links.

## Data model notes

- There is no database yet; with a visitor's consent, page views are sent to War Room, and the site keeps none itself.
- The planned Supabase tables are inquiries, posts, gallery items, consents, profiles and messages, with row level security on every table.
- An inquiry will be saved before any email is sent, and the visitor sees success only after the save.
- Copy, contact details and design cards are plain TypeScript files in `content/en/` and `lib/contact.ts`.

## Telemetry & analytics

```json
{
  "version": 1,
  "slug": "enchanted-bakery",
  "kind": "website",
  "healthRoute": "/api/health",
  "pageViews": {
    "status": "incomplete",
    "table": null,
    "site": null,
    "writtenBy": "app/(site)/api/page-view/route.ts",
    "columns": ["page", "referrer", "session_id", "is_new_visitor", "load_time", "screen_width", "user_agent"],
    "notCounted": ["visitors who decline or haven't answered", "visitors with Global Privacy Control", "pages that don't exist", "previews and local development"],
    "needsConsent": true
  },
  "sources": [
    {
      "provider": "vercel-speed-insights",
      "status": "working",
      "installedIn": "app/layout.tsx",
      "measures": ["core web vitals", "page address", "country", "device type"],
      "readKey": null
    }
  ],
  "events": [
    { "name": "email_link_opened", "where": "components/ContactDetails.tsx", "measured": false },
    { "name": "phone_link_opened", "where": "components/ContactDetails.tsx", "measured": false },
    { "name": "order_email_started", "where": "components/ContactDetails.tsx", "measured": false },
    { "name": "page_shared", "where": "components/ShareButton.tsx", "measured": false },
    { "name": "designs_carousel_used", "where": "components/DesignsCarousel.tsx", "measured": false }
  ],
  "gaps": [
    "Page views aren't sent yet: the War Room key isn't set, and War Room has to switch on its receiving address. War Room names the site from the key.",
    "Only visitors who accept are counted, so totals will be lower than real traffic.",
    "Email, phone and order-email clicks aren't measured, so nobody can tell how many visitors get in touch.",
    "It isn't known which page or treat leads to an inquiry.",
    "Google Search Console isn't confirmed as set up, so search traffic is unknown.",
    "Page errors aren't reported anywhere outside Vercel's logs."
  ]
}
```

## API keys / secrets

The site uses one secret key, for War Room page stats, and it isn't set yet. Planned ones are listed in `docs/architecture.md`.

- `NEXT_PUBLIC_SITE_URL` — public site address, needed once a domain is bought.
- `GOOGLE_SITE_VERIFICATION` — Google Search Console verification code.
- `WAR_ROOM_INGEST_KEY` — lets the site send page views to War Room.
- `WAR_ROOM_INGEST_URL` — optional, replaces War Room's default address.
- `WAR_ROOM_TRACK_IN_DEV` — optional, sends page views while testing.
- `IP_HASH_SALT` — scrambles visitor IPs for rate limiting.

## Recommended workflow / next steps

1. Upload this file to War Room so the uptime pings start.
2. Collect the owner's photos, story and order details, then replace the placeholders.
3. Write the real Privacy Policy; it has to be published before the site collects anything.
4. Build the inquiry form with validation, spam protection and an email to the owner.
5. Approve the cookie banner, describe page stats in the Privacy Policy, then add the War Room key in Vercel.
6. Choose the hosting plan and buy the domain, then update the site address in this file and upload it again.
7. Extend the automated tests to the carousel math and the inquiry form.

## Design to-do list

- Replace the "Coming soon" pages with real content, one at a time.
- Add the friendly 404 page described in the product requirements.
- Swap in the original ivy and piping-bag art.
- Decide on the light-mode focus ring color, which needs more contrast.
- Settle the brand voice: "I" or "we".
- Get the owner's approval for the cookie banner and its footer link.

## Brainstormed ideas backlog

- Blog written and published by the owner from a built-in admin page _(added 2026-12-28)_
- RSS feed for the blog _(added 2026-12-28)_
- Gallery of past work, managed by the owner _(added 2026-12-28)_
- Optional customer accounts with a message thread for each inquiry _(added 2026-12-28)_
- Spanish version of the site _(added 2026-12-28)_
- Decorative 3D touches such as sparkles and floating sprinkles _(added 2026-12-28)_
- A short seasonal notice the owner can switch on, for holiday order deadlines _(added 2026-12-29)_
- A printable card with a QR code that opens the contact page, for deliveries and events _(added 2026-12-29)_

## Legal & personal concerns

- The privacy policy page is still a placeholder and needs real content before the site collects inquiries.
- War Room page stats and Google Analytics may run only after a visitor accepts, and the privacy policy has to describe the page stats before they're switched on. The page-speed tool already in use should be named in the privacy policy.
- Vercel's free plan is for non-commercial use, so the hosting plan needs a decision before the business launch.
- The owner's business email and phone number are public on purpose; her street address isn't shown anywhere.
- Photos of customers or children need permission before they go in the gallery.

Not legal advice; flagged for review.

## Change log

- 2027-01-02 — Added a cookie banner, page-view reporting to War Room for visitors who accept, and the first automated tests.
- 2026-12-29 — Reviewed the whole project and rewrote this overview in War Room's format, adding telemetry, open decisions and placeholder details. Lint, types, build and the dependency audit all passed.
- 2026-12-28 — Added a public health check (/api/health) for War Room's uptime pings, and this overview.
- 2026-12-20 — Project started. Built the homepage, contact page and "Coming soon" pages, and added search metadata, page sharing, brand icons, Speed Insights and CI.

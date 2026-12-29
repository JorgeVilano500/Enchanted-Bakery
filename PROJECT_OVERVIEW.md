# Enchanted Bakery — Project Overview

_Last updated: 2026-12-28_

**Live site:** https://enchanted-bakery-alpha.vercel.app

**Repository:** https://github.com/JorgeVilano500/Enchanted-Bakery

<!--
  This file is read by War Room, the developer's project dashboard: drop it on Fleet's
  "+ REGISTER UNIT" to add or refresh this project. Parts of it are shown to logged-out
  visitors and this repo is public, so keep secrets, personal details and security findings out.
  War Room reads one line per bullet: keep each bullet on a single line.
-->

## What this is

Enchanted Bakery is the website for a one-person custom bakery that delivers around the San Francisco Bay Area. It shows off custom cakes, cookies, cupcakes and stuffed conchas, and gives visitors an easy way to get in touch about an order. The homepage and contact page are built; a blog, a gallery of past work and an inquiry form come next. The site takes no payments.

## Tech stack

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19
- TypeScript 5 in strict mode
- Tailwind CSS 4 design tokens, with CSS Modules for the designed components
- Vercel for hosting, with Speed Insights for page speed
- GitHub Actions for lint, type, build and dependency checks
- Playwright, used only to generate the share images
- Supabase for the database, sign-in and file storage (chosen, not installed yet)

## Project structure

```
app/(site)/       — public pages: home, contact and six "Coming soon" pages
app/(site)/api/   — /api/health, the uptime check
app/              — root layout, global styles, icons, sitemap and robots rules
components/       — UI, each with its own CSS Module
content/en/       — all user-facing copy, kept separate so Spanish can be added
lib/              — contact details, page metadata, structured data, sharing, carousel math
public/           — decorative art and generated share images
scripts/          — share image generator
docs/             — product, architecture, design, security, privacy, testing and deployment guides
```

## Current status

**Built and working:**
- Homepage with hero, designs carousel, story section and contact call to action
- Contact page with email and phone, without a form
- Search metadata, sitemap, robots rules, structured data and link preview images
- A "Share this page" button
- A public health check, /api/health, for War Room's uptime pings; it confirms the web server answers, and there is no database to check yet

**Coming soon pages:** Product History, My Story, Blogs, FAQ, Privacy Policy and Delivery Process.

**Not built yet:** the inquiry form, cookie banner and Google Analytics, the blog and its admin page, the gallery, and customer accounts with message threads.

**Placeholders:** the design card descriptions are placeholder copy until the owner supplies her own.

**Tests:** No automated tests. CI runs lint, type checks, a build and a dependency audit on every pull request and on main.

## Data model notes

- There is no database yet, and the site stores nothing about visitors.
- The planned Supabase tables are inquiries, posts, gallery items, consents, profiles and messages, with row level security on every table.

## API keys / secrets

The site uses no secret keys today. Its two optional settings are listed in `.env.example`, and planned ones are in `docs/architecture.md`.

- `NEXT_PUBLIC_SITE_URL` — public site address, needed once a domain is bought
- `GOOGLE_SITE_VERIFICATION` — Google Search Console verification code

## Recommended workflow / next steps

1. Register this file in War Room so the uptime pings start.
2. Build the inquiry form with validation, spam protection and an email to the owner.
3. Publish the privacy policy and cookie banner before turning on Google Analytics.
4. Buy a domain, then change the "Live site" line above to it so War Room pings the real address.
5. Choose the hosting plan before the business launch.
6. Replace the placeholder copy and photos with the owner's own.

## Design to-do list

- Replace the "Coming soon" pages with real content, one at a time.
- Decide on the light-mode focus ring color, which needs more contrast.
- Settle the brand voice: "I" or "we".

## Brainstormed ideas backlog

- Blog written and published by the owner from a built-in admin page _(added 2026-12-28)_
- RSS feed for the blog _(added 2026-12-28)_
- Gallery of past work, managed by the owner _(added 2026-12-28)_
- Optional customer accounts with a message thread for each inquiry _(added 2026-12-28)_
- Spanish version of the site _(added 2026-12-28)_
- Decorative 3D touches such as sparkles and floating sprinkles _(added 2026-12-28)_

## Legal & personal concerns

_(Not legal advice — flagging for review.)_

- The privacy policy page is still a placeholder and needs real content before the site collects inquiries.
- Google Analytics must load only after a visitor accepts cookies.
- Vercel's free plan is for non-commercial use, so the hosting plan needs a decision before the business launch.

## Change log

- 2026-12-28 — Added a public health check (/api/health) for War Room's uptime pings, and this overview.
- 2026-12-20 — Project started. Built the homepage, contact page and "Coming soon" pages, and added search metadata, page sharing, brand icons, Speed Insights and CI.

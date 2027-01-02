# Enchanted Bakery: project docs

Context for anyone building this site, people and AI coding models alike (Claude, Codex, Cursor, Copilot, CodeRabbit and others). Read this page first, then the doc that matches your task.

Last updated: 2027-01-02 · Project phase: **1, public site**. Homepage and a contact page without its form are built; the other linked pages are "Coming soon"

## What we're building

Enchanted Bakery is a one-person custom bakery. People find her work online and reach out to ask for custom cakes, cookies, cupcakes and stuffed conchas. The website shows her work, tells her story, runs a blog that promotes her services and makes it easy to send an inquiry. **The site takes no payments: no checkout, cart or stored card details.** A later phase (Phase 3) adds optional customer accounts with message threads, so the owner and each customer can talk about an order in one place.

Official mission statement (use it word for word):

> At Enchanted, we believe every sweet creation should feel like a little bit of magic. Our mission is to bring joy, wonder, and sweetness into every moment through freshly baked treats made with love, passion, and care.

## Doc map

| Doc | Read it when you are… |
|---|---|
| [PRD.md](PRD.md) | deciding what to build: goals, non-goals, phases, page-by-page requirements, copy rules |
| [architecture.md](architecture.md) | choosing where code goes, rendering and caching, data model, server actions, env vars |
| [design_system.md](design_system.md) | building or styling any UI: tokens, fonts, components, carousel spec, dark mode, assets |
| [code_style.md](code_style.md) | writing any code: TypeScript, React/Next patterns, naming, styling rules, commits |
| [customer-accounts.md](customer-accounts.md) | working on sign-in, roles, inquiries, message threads, the owner's inbox |
| [Security.md](Security.md) | touching auth, forms, uploads, database access, secrets, headers |
| [privacy-consent.md](privacy-consent.md) | collecting or storing anything about a person, cookies, analytics, emails, photos |
| [testing.md](testing.md) | writing tests or deciding what "done" means |
| [deployment.md](deployment.md) | hosting, environments, domains, email setup, releases, the launch checklist |
| [coderabbit.md](coderabbit.md) | setting up or responding to automated PR review |
| [design/reference/](design/reference/) | the approved design: `enchanted-bakery-boilerplate.html` (open it in a browser) and `enchanted-bakery-homepage.pdf` (rendered screenshot) |

The root [AGENTS.md](../AGENTS.md) is the short version that coding agents load automatically; [CLAUDE.md](../CLAUDE.md) imports it.

## Which source wins

1. The developer's or owner's latest explicit instruction.
2. Items marked **Decided** in these docs.
3. The design reference in `design/reference/` for look and behavior.
4. Existing code.

When two of these disagree, follow the higher one and point out the conflict. Don't quietly "fix" either side.

## Status labels used in every doc

- **Decided**: build to it.
- **Proposed**: the default unless someone objects. Fine to build to it, but keep it easy to swap.
- **Open**: don't pick for us. Ask the developer, or build only the parts that don't depend on it.

## Decision log

| ID | Decision | Status | Current answer or proposed default | Details |
|---|---|---|---|---|
| D-00 | Framework | **Decided** | Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 5 (strict), Tailwind CSS 4.3.3 | architecture.md |
| D-00b | Look and feel | **Decided** | The boilerplate HTML in `design/reference/` | design_system.md |
| D-00c | Payments | **Decided** | None, ever, unless the owner changes this | PRD.md |
| D-00d | Mission statement | **Decided** | Used verbatim (quoted above) | PRD.md |
| D-01 | How customers and the owner communicate | **Decided** 2026-12-17 | Email first: the contact form saves the inquiry and emails the owner, who replies from Gmail. Passwordless customer accounts with a message thread per inquiry come in a later phase (Phase 3) | customer-accounts.md |
| D-02 | How blog posts are written and stored | **Decided** 2026-12-17 | The owner writes posts herself in a built-in admin page; posts stored as Markdown in Supabase | architecture.md |
| D-03 | Database, auth and file storage | **Decided** 2026-12-17 | Supabase (Postgres, Auth, Storage), free plan to start | architecture.md |
| D-04 | Hosting and monthly budget | Host **Decided** 2026-12-20 · budget **Decided** · Vercel plan **Open** | Host: Vercel, deployed from GitHub. Budget: **$0/month** plus the domain. These conflict: Vercel's free plan is for non-commercial use only, so choose Vercel Pro (~$20/mo) or another host before the business launch | deployment.md §2 |
| D-05 | Transactional email | Proposed | Resend free tier, with Reply-To set to the customer | architecture.md |
| D-06 | Spam protection | Proposed | Cloudflare Turnstile, a honeypot field and per-email/IP rate limits | Security.md |
| D-07 | Analytics and cookies | **Decided** 2026-12-17 · consent model Proposed | Google Analytics 4, loaded **only after the visitor accepts** a cookie banner. Vercel Speed Insights (page speed only, no cookies) was added separately in PR #2 | privacy-consent.md |
| D-08 | Languages | **Decided** 2026-12-17 | English at launch, built so Spanish can be added later without a rewrite | architecture.md §10 |
| D-09 | Domain name | Open (to buy) | Domain needs to be bought; name not chosen yet | deployment.md |
| D-10 | Package manager | **Decided** 2026-12-20 | npm, with `package-lock.json` committed. Node 24.x, pinned in `package.json` | code_style.md |
| D-11 | Test tooling | Proposed | Vitest and Playwright are installed and run in CI. React Testing Library and axe-core are not added yet | testing.md |
| D-12 | Git host and automated review | **Decided** 2026-12-17 | GitHub (public repo, connected 2026-12-20) with GitHub Actions for CI, then CodeRabbit | coderabbit.md |
| D-13 | Styling approach | **Decided** 2026-12-17 | Designed components: CSS Modules ported rule for rule from the boilerplate. Tokens are CSS custom properties, mapped 1:1 into Tailwind v4 `@theme` for new work. Tailwind preflight is **not** loaded | design_system.md §2.1, code_style.md §5 |
| D-14 | Validation library | Proposed | Zod, shared by client and server. Installed for `/api/page-view` | code_style.md |
| D-15 | Data retention | Proposed | Inquiries and threads deleted 24 months after last activity | privacy-consent.md |
| D-16 | Minimum age | Proposed | Site not directed to children under 13 | privacy-consent.md |
| D-17 | Light-mode focus ring contrast | Open (owner) | Current ring fails 3:1; fix proposed in design_system.md | design_system.md |
| D-18 | Brand voice: "I" or "we" | Open (owner) | Mission statement says "we"; section titles say "My" | PRD.md |
| D-19 | Street address | **Decided** 2026-12-20 | Not shown anywhere. Later, an admin setting lets the owner show or hide it, off by default | PRD.md FR-A5 |
| D-20 | War Room page-view stats | **Decided** 2027-01-02 · banner look and wording Open (owner) | War Room page-view stats, opt-in under the analytics consent. The browser talks only to this site, which passes each view on from the server, so the CSP needs no new origin | privacy-consent.md §5.4 |

## Keeping these docs current

- A PR that changes a decision, route, token, data model, env var or dependency updates the matching doc **in the same PR**, plus this decision log.
- Bump the "Last updated" date on any doc you change.
- Never paste secrets, real customer data or real conversations into docs.
- These docs describe intent. If code and docs disagree and nobody has said which is right, ask.

## Glossary

- **Owner** (also "the baker"): the founder of Enchanted Bakery and the site's only admin. Brand email: Enchantedbyjacki@gmail.com.
- **Developer**: the person building and maintaining the site for the owner.
- **Customer**: anyone who sends an inquiry. No account in Phases 1–2; optional passwordless account in Phase 3 (D-01).
- **Inquiry**: one request for a custom order, sent through the contact form.
- **Thread**: the conversation attached to one inquiry (Phase 3).
- **Design**: a showcase card in the home carousel (Custom Cakes, Cookies, Cupcakes, Stuffed Conchas).
- **Product History**: the gallery of past work, at `/product-history`.
- **Post**: a blog article, under `/blogs`.
- **Placeholder**: copy or an image that stands in for owner-supplied content. It must stay visibly marked until replaced.

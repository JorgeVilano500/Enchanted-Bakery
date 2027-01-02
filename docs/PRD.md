# Product requirements: Enchanted Bakery website

Status: Draft v0.1 · Last updated 2026-12-21
Related: [design_system.md](design_system.md) · [architecture.md](architecture.md) · [customer-accounts.md](customer-accounts.md) · [privacy-consent.md](privacy-consent.md)

## 1. Summary

A website for Enchanted Bakery, a small custom bakery run by one baker. It has three jobs:

1. **Showcase** her cakes, cookies, cupcakes and stuffed conchas, and tell her story.
2. **Promote** her services through a blog she can keep up herself.
3. **Collect inquiries** for custom orders, and later give her one place to talk with each customer.

The site never takes payments. Quotes, deposits and payment happen outside the site, between the owner and the customer.

## 2. Background

- **Services**: Custom Cakes, Cookies, Cupcakes, Stuffed Conchas.
- **Brand source**: her business card. Sage green card, forest green border, ivy vine corners, a hand-drawn piping bag.
- **Public contact**: Enchantedbyjacki@gmail.com · (510) 927-6049. She delivers around the San Francisco Bay Area (Q-01, kept general for now).
- **Mission statement** (official, verbatim):
  > At Enchanted, we believe every sweet creation should feel like a little bit of magic. Our mission is to bring joy, wonder, and sweetness into every moment through freshly baked treats made with love, passion, and care.
- **Approved design**: [design/reference/enchanted-bakery-boilerplate.html](design/reference/enchanted-bakery-boilerplate.html) and the homepage screenshot [design/reference/enchanted-bakery-homepage.pdf](design/reference/enchanted-bakery-homepage.pdf).

## 3. Goals

| ID | Goal | How we'll know |
|---|---|---|
| G1 | Turn visitors into complete inquiries, easily on a phone | Inquiries per month; share that include a date and details; GA `generate_lead` events by source page |
| G2 | Show her work and personality | Visitors reach Product History or My Story; time on page |
| G3 | Promote services with a blog she can maintain without the developer | She publishes posts on her own; blog visits that lead to an inquiry |
| G4 | Give her one organized place for customer conversations (Phase 3, D-01) | She stops losing requests across apps; reply time |
| G5 | Stay cheap, low-maintenance and safe with customer data | Monthly cost within budget (D-04); no data incidents |

## 4. Non-goals

- **No transactions**: no checkout, cart, deposits, invoices or stored payment details. Never show invented prices.
- No instant booking or calendar reservations. The owner confirms every order personally.
- No marketplace, extra vendors, inventory, or delivery tracking.
- No live-chat features (typing indicators, presence). Async messages are enough (customer-accounts.md).
- No native mobile app.
- No public blog comments at launch (Q-09).

## 5. Users

| User | Needs | Notes |
|---|---|---|
| Prospective customer | See designs, understand how ordering works, send a request with a date and details | Mostly on a phone, often arriving from social media (assumption, Q-04) |
| Returning customer | Re-order; see the earlier conversation | Phase 3 |
| Blog reader | Fun, useful posts; an easy path to "order something like this" | Some are not yet customers |
| Owner | Never miss an inquiry; reply quickly; post photos and blog posts herself | Not technical; likely works from her phone (assumption, Q-05) |
| Developer | Clear specs, low-maintenance stack | Builds and maintains the site |

## 6. Phases

**Phase 0: Docs** (now). These files plus the design reference.

**Phase 1: Public site (first launch)**
- Home built exactly to the design (section 7.2).
- Contact page with a working form: saves the inquiry, then emails the owner (section 7.3).
- A real Privacy Policy page. It is **required before the form collects anything** (privacy-consent.md).
- Coming-soon pages for every other route.
- SEO basics, 404 page.
- Google Analytics behind a cookie consent banner (FR-G7, D-07).

**Phase 2: Content and owner admin**
- Owner admin: sign in, inquiry inbox (read, set status, private notes), blog editor, gallery manager.
- Blog list and post pages.
- Product History gallery.
- My Story, FAQ and Delivery Process pages with the owner's own copy.

**Phase 3: Customer accounts and messaging** (D-01)
- Passwordless sign-in, one message thread per inquiry, photo attachments, email notifications.

**Planned, not scheduled**: Spanish version (D-08). Phase 1 code keeps copy in `content/en/` so it can be translated without a rewrite (architecture.md §10).

**Later ideas** (not committed): newsletter, small Three.js decorations (never core content), real testimonials shared with permission, Instagram links.

## 7. Requirements by page

Requirement IDs are stable; reference them in PRs and tests.

### 7.1 Global

- **FR-G1** Sticky header: mini wordmark ("Enchanted" + "Bakery") linking to `/`; nav links Home, Product History, My Story (`/about`), Blogs, Contact Us. The current route's link gets `aria-current="page"` and the active pill style.
- **FR-G2** Footer: two link columns (Contact us, FAQ, Privacy policy, Delivery process | Product history, Blogs), wordmark, the service area line "Delivering around the Bay Area", "Copyright © {current year}".
- **FR-G3** Light and dark mode follow `prefers-color-scheme`. Whether to add a manual toggle is open (design_system.md).
- **FR-G4** Every page has a unique title and description, a canonical URL, Open Graph and social card tags, and its own share images. Set in `content/en/seo.ts` (architecture.md §12).
- **FR-G5** A friendly 404 page in the coming-soon style, with buttons back home and to Contact.
- **FR-G6** Phase 2+: owner sees an "Admin" link; Phase 3: header shows "Sign in" or the account menu. Not designed yet.
- **FR-G7** Cookie consent banner on first visit: **Accept** and **Decline** buttons with equal weight, plus a Privacy Policy link. Google Analytics loads only after Accept. A "Cookie settings" link in the footer reopens the choice. Visitors sending Global Privacy Control are treated as Decline. Details in privacy-consent.md §5. The banner and footer link aren't designed yet, so the owner approves them.
- **FR-G8** "Share this page" in the footer shares the current page's title, short text, canonical link and, where the browser allows files, a screenshot of that page. If the image is refused, it asks for another tap and shares just the link. Without native sharing, it copies the link. No social widgets or trackers. Receiving apps decide what they show, so never promise that an image will appear. Placement approved 2026-12-20. The button is reusable: later pages may place it elsewhere too.

### 7.2 Home `/`

Section order is fixed: Hero, Designs carousel, My story, Contact CTA.

- **FR-H1 Hero**: sage band with ivy corners; wordmark with leaf swash; lede "If you enjoy our cakes, you can contact us for your own custom cakes."; buttons **Contact us** (honey, goes to `/contact`) and **Browse history** (line style, goes to `/product-history`); photo frame with blush-deep offset shadow. The piping-bag drawing and the "Cake photo goes here" tag stay until a real photo arrives.
- **FR-H2 Designs carousel**: heading "Check out our designs", subline "Custom cakes, cookies, cupcakes and stuffed conchas, all made to order."; four cards (Custom Cakes, Cookies, Cupcakes, Stuffed Conchas) with the exact focus-carousel behavior in design_system.md §6; "View all designs" button goes to `/product-history`; the note "Drawings stand in for photos. Descriptions are placeholder copy." stays while that's true.
- **FR-H3 My story**: photo box ("Baker photo goes here") and a "My mission" box holding **the official mission statement**, which replaces the boilerplate's placeholder paragraph. "Learn more" goes to `/about`. The heading says "My" while the statement says "we"; see D-18.
- **FR-H4 Contact CTA**: lavender band, "Contact us for custom cakes", body copy as in the design, "Contact form" button goes to `/contact`.

### 7.3 Contact `/contact`

**Built now (2026-12-21):** heading "Contact us", the intro, email and phone (FR-C1), the service area, and a "What to tell us" card whose button opens an email with the questions filled in. The site itself collects nothing. The card takes the place of the form below, which needs the database (D-03), email sending (D-05) and a real Privacy Policy first.

- **FR-C1** Heading "Contact us form", intro line, email and phone links (`mailto:` and `tel:+15109276049`) with their line icons. Ivy corners.
- **FR-C2** Fields, exactly as designed: Name (required), Email (required), Phone, Date needed, "What would you like?" (Custom cake · Cookies · Cupcakes · Stuffed conchas · A little of everything), "Tell us about it" (placeholder: "Occasion, servings, flavors, colors, theme...").
- **FR-C3** Validate in the browser for convenience and **on the server as the real check**. Errors appear beside their fields and are announced to screen readers.
- **FR-C4** Show success **only after the server has saved the inquiry**. On failure, say so plainly and offer the email address and phone number as a fallback.
- **FR-C5** On save, email the owner the full details, with Reply-To set to the customer so she can answer from Gmail (D-05). If the email fails, the inquiry is still saved and still appears in the admin inbox (Phase 2).
- **FR-C6** Spam protection that most people never see (D-06).
- **FR-C7** A short privacy line under the button that links the Privacy Policy (privacy-consent.md §4).
- **FR-C8** "Date needed" can't be in the past. A minimum lead time is pending Q-03.
- **FR-C9** `/contact?treat=cookies` (from a blog post or carousel card) pre-selects the treat.
- **Proposed extra fields, which need owner approval before they're added**: servings or quantity, pickup or delivery, how you heard about us, permission to feature photos of the order, inspiration photo upload (Phase 3).

### 7.4 Coming-soon pages (built)

They are marked `noindex` and left out of the sitemap, so search engines don't judge the site by empty pages. When a page gets real content, move it from `content/en/pages.ts` to `content/en/seo.ts`.

`/product-history`, `/about`, `/blogs`, `/faq`, `/privacy-policy`, `/delivery-process` all render one shared `<ComingSoon title message />` until their real page ships. Titles and messages come from `content/en/pages.ts` (copied from the boilerplate's `soon` object). **`/privacy-policy` must get real content before the contact form goes live.**

### 7.5 Blog `/blogs` and `/blogs/[slug]` (Phase 2)

- **FR-B1** List page: newest first; cover image, title, date, excerpt; filter by tag (Cakes, Cookies, Cupcakes, Conchas, Behind the scenes; owner confirms the list). Pages of 12.
- **FR-B2** Post page: title, date, cover image with alt text, body (Markdown: headings, lists, images, links), tags, and an "Order something like this" button that links `/contact?treat=…`.
- **FR-B3** The owner writes, previews, publishes, edits and unpublishes posts without the developer (D-02). Drafts are never public.
- **FR-B4** SEO: per-post metadata, Open Graph image, `BlogPosting` structured data, entry in the sitemap, RSS feed at `/blogs/rss.xml`.
- **FR-B5** Share links are plain URLs: no third-party share widgets or trackers.

### 7.6 Product History `/product-history` (Phase 2)

- **FR-P1** Gallery grid of past work, filterable by category; tapping opens a larger view with title and short description.
- **FR-P2** The owner adds, edits, hides and reorders items, and marks some as "featured" for the home carousel.
- **FR-P3** Photos show the treats. No identifiable customers or children without permission (privacy-consent.md §6).

### 7.7 My Story `/about`, FAQ, Delivery Process, Privacy Policy (Phase 1–2)

The owner writes these; nothing gets invented. FAQ uses an accessible disclosure pattern (`<details>` or equivalent). Delivery Process explains pickup and delivery, lead times and how quotes work, once Q-01, Q-02 and Q-03 are answered. Privacy Policy is outlined in privacy-consent.md §8.

### 7.8 Owner admin `/admin` (Phase 2)

- **FR-A1** Owner-only, behind strong sign-in (Security.md §3).
- **FR-A2** Inquiry inbox: unread first, then by date needed; status (new, replied, quoted, booked, completed, declined, cancelled); private notes; archive. Works well on a phone.
- **FR-A3** Blog editor and gallery manager (FR-B3, FR-P2). Image upload with required alt text.
- **FR-A4** Simple and plain. Admin screens may use a quieter version of the brand styles.
- **FR-A5** A "Show street address" setting, **off by default** (D-19). One setting controls the address everywhere: on the page and in the structured data. While it's off, the server never sends the address to the browser or a public API, because hiding it with CSS or client code would still expose it. Turning it on asks for confirmation, since the address may be her home.

### 7.9 Customer account `/account` (Phase 3)

Specified in [customer-accounts.md](customer-accounts.md).

## 8. Content and copy rules

1. **Never invent** testimonials, reviews, prices, addresses, awards, years in business, ingredients or health claims.
2. Placeholder copy and images stay **visibly marked** (the small `.note` text or a photo `.tag`) until the owner supplies the real thing.
3. Use the mission statement word for word. Don't edit or shorten it without the owner.
4. Keep existing copy exactly as in the design unless the owner changes it.
5. Product names: "Custom Cakes", "Cookies", "Cupcakes", "Stuffed Conchas" (title case on cards, sentence case in running text).
6. Allergen line: the site should say treats are made in a kitchen that handles common allergens. The owner supplies the exact wording (Q-07).

## 9. Non-functional requirements

| Area | Requirement |
|---|---|
| Accessibility | WCAG 2.2 AA. Zero axe violations. Full keyboard use. 44px minimum tap targets. Honor `prefers-reduced-motion` |
| Performance | Lighthouse mobile Performance ≥ 90; LCP < 2.5 s; CLS < 0.1. Public pages ship client JS only where needed (carousel, form, nav state) |
| Responsive | 320px to 1440px+; layout breakpoints at 860px and 520px |
| Browsers | Last 2 versions of Safari (iOS and macOS), Chrome (Android and desktop), Firefox, Edge. `light-dark()` needs Safari 17.5+, Chrome 123+, Firefox 120+ |
| Reliability | An inquiry is never lost: it's saved before any email is sent; the user sees success only after the save |
| Privacy | Collect only what's listed in privacy-consent.md. Google Analytics is the only third-party tracker and loads only after opt-in, as do War Room page stats (D-20). No personal data in analytics. Fonts self-hosted |
| Cost | $0/month running cost; the only planned expense is the domain (D-04) |
| SEO | Sitemap, robots, canonical URLs, structured data that never includes invented facts |

## 10. Open questions (business and content)

Technical decisions live in the decision log in [README.md](README.md).

| ID | Question | Why it matters |
|---|---|---|
| Q-01 | **Partly answered 2026-12-20:** she delivers around the Bay Area, worded generally on purpose. Still open: where she is based, and which cities | Delivery page, privacy law, local SEO. Say "Bay Area" only; don't name cities until she does |
| Q-02 | **Partly answered 2026-12-20:** delivery. The site doesn't offer pickup. Still open: delivery fee and radius | Delivery Process page, form fields |
| Q-03 | Minimum lead time for orders (for example 1–2 weeks for cakes)? | Form date validation, FAQ |
| Q-04 | Where do customers find her today (Instagram, TikTok, Facebook, word of mouth)? Which social links go on the site? | Footer links, blog strategy |
| Q-05 | Will she manage posts and inquiries from her phone, a laptop, or both? | Admin design |
| Q-06 | Does she have photos of past work, and of herself, ready to use? | Hero, story, gallery, carousel |
| Q-07 | Allergen and dietary wording (nut-free, gluten-free or vegan options?) | FAQ, product copy |
| Q-08 | Does she operate under a cottage food permit or a commercial kitchen, and does she want that shown? | Footer or FAQ disclosure; what can be offered |
| Q-09 | Blog comments: none, or later? | Moderation load, spam, privacy |
| Q-10 | How does she take payment (cash, Zelle, Venmo)? Deposits? Only to explain on the FAQ, never to process | FAQ copy |
| Q-11 | Should her first name and photo appear on the site? | My Story page, privacy |
| Q-12 | Blog topics she wants (recipes, behind the scenes, seasonal menus, events)? | Tags, launch content |

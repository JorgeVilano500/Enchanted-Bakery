# Testing

Status: Proposed (D-11) · Last updated 2027-01-02
Related: [code_style.md](code_style.md) · [Security.md](Security.md) · [design_system.md](design_system.md) · [deployment.md](deployment.md)

## 1. Tools (Proposed)

| Layer | Tool | Covers |
|---|---|---|
| Static | `tsc --noEmit`, `eslint` | Types, Next.js and React rules, hooks, a11y lint |
| Unit | **Vitest** | Pure logic: carousel math, Zod schemas, rate-limit math, formatting |
| Component | Vitest + **React Testing Library** + `jsdom` + `@testing-library/user-event` | Client components: carousel, contact form states, header active link |
| End to end | **Playwright** (Chromium, WebKit, mobile viewport) | Real routes and flows, Server Components, Server Actions, dark mode, reduced motion |
| Accessibility | **`@axe-core/playwright`** | Zero violations on every page, light and dark |
| Visual | Playwright screenshots | Home, contact and coming soon at 390px and 1280px, light and dark |
| Database | SQL tests (Supabase CLI + pgTAP), or integration tests against a local Supabase | RLS policies (Phase 2–3) |
| Performance | Lighthouse CI (optional) | Budgets in PRD §9 |

**Async Server Components can't be rendered in Vitest/RTL.** Test them through Playwright, and keep their logic in plain functions that unit tests can reach.

**Installed so far:** Vitest (`npm test`) and Playwright (`npm run test:e2e`, which needs `npm run build` first and `npx playwright install chromium` once). They cover the cookie banner and War Room page stats. Everything else below is still to be written.

Layout: unit and component tests sit beside the code (`lib/carousel.test.ts`, `components/DesignsCarousel.test.tsx`); E2E specs live in `tests/e2e/`.

## 2. What must be tested, by area

### Carousel (design_system.md §6)
- `getPosition(index, current, n)` table test for n = 4 (and n = 3, 5): every index for every current, including wraparound (e.g. current 0 puts index 3 at −1).
- Next and Prev loop at both ends; a dot jumps to that card; clicking a side card focuses it.
- ArrowLeft/ArrowRight when the stage has focus; a swipe beyond 40px moves one card, under 40px does nothing.
- The live region reads "Custom Cakes, 1 of 4" and updates; the active dot has `aria-current`; hidden cards are `aria-hidden`.

### Contact form (PRD §7.3)
- Schema: name and email required; email format; length limits; date not in the past; treat must be one of the allowed values.
- Action: invalid input returns field errors and **saves nothing**; a filled honeypot saves nothing and looks like success; a Turnstile failure is rejected; rate limit is enforced.
- **Success message appears only after the save succeeds** (FR-C4): mock a failing save and assert no success text and the fallback contact info shown.
- Email failure after a successful save still returns success, and the inquiry exists.
- `?treat=cookies` pre-selects Cookies.

### Routing and layout
- Every route renders: `/`, `/contact` and each coming-soon page with the right title and message.
- Exactly one nav link has `aria-current="page"` on each top-level page.
- Unknown URL shows the custom 404.
- Home section order: Hero, Designs, My story, CTA. The mission box shows the official mission statement verbatim.

### SEO and sharing (architecture.md §12)
- Every public page has a unique title and description, and a canonical link on the configured origin. The card image and screenshot return 200.
- The sitemap lists exactly the finished pages. Every link in the header, footer and buttons returns 200. Coming-soon pages are `noindex`. Structured data has no address, price or rating, and names no city.
- Sharing, with `navigator.share`, `canShare` and `clipboard` mocked, and the `share` mock using up the tap on every call as real browsers do: with the image; without file support; image missing or still loading; file share rejected (asks for another tap, then shares only the link); sheet dismissed (no message, no copy); no share support (copies the link); copy blocked (shows the link).
- The screenshot isn't downloaded until the button is near the screen.
- Real iPhone and Android: the share sheet opens with the image attached.

### Accessibility and design
- axe: zero violations on every public page, light and dark.
- Keyboard: tab through the header, carousel and form with visible focus everywhere.
- Every interactive element is at least 44 × 44px (Playwright bounding-box check on header, dots, arrows, buttons).
- `prefers-reduced-motion: reduce` (Playwright `reducedMotion`): no transitions on carousel cards.
- Dark mode (`colorScheme: 'dark'`): the piping-bag art has the invert filter; accent colors unchanged.
- **Design check**: compare Playwright screenshots of the Next.js home page with the reference HTML (`docs/design/reference/enchanted-bakery-boilerplate.html`, once its PNG assets are present) at the same viewport. Small differences are expected; review them by eye.

### Cookie consent and analytics (FR-G7, privacy-consent.md §5)
- First visit: banner shown; **no requests to any Google domain** (Playwright: watch network requests for `googletagmanager.com` / `google-analytics.com`) and no `_ga` cookies.
- Accept: GA script loads, `_ga` cookie set; choice survives reload.
- Decline: no Google requests or cookies, including after reload and navigation.
- Accept then Decline via footer "Cookie settings": `_ga*` cookies removed; no GA on the next page.
- GPC on (`navigator.globalPrivacyControl = true` via an init script): no banner, no GA.
- `/admin`, `/account`, `/sign-in`: never load GA, even after Accept.
- `generate_lead` event payload contains only `treat`, with no name, email, phone or message (spy on `window.gtag` / `dataLayer`).
- Banner buttons have equal size, are keyboard reachable, and the banner passes axe.

### War Room page stats (D-20)
- Built: `app/(site)/api/page-view/route.test.ts` checks what is sent, what is dropped, the rate limit, and that War Room failures never reach the visitor or log the key.
- Built: `tests/e2e/consent.spec.ts` checks that nothing is sent or stored before Accept, after Decline or with GPC, and that one view is sent per page after Accept.
- War Room is always mocked. Tests never send it anything.

### Security and accounts (Phase 2–3), required before release
- Customer A can't read or write customer B's inquiries, messages or attachments, through the UI **or** directly through the database API with A's session.
- The public key can't insert into `inquiries` directly.
- Non-owners get 404 on `/admin/**` and can't call owner actions.
- Uploads: wrong file type (by bytes), oversize and SVG are rejected; saved images have no EXIF/GPS.
- Blog Markdown containing `<script>` or `javascript:` links renders harmlessly.
- Linking guest inquiries happens only after email verification.

## 3. Test data

- **Never use real customer data** in tests, seeds, screenshots or fixtures. Use obviously fake names ("Test Customer") and `@example.com` emails.
- External services are mocked in unit and component tests. E2E uses test keys: Turnstile has official always-pass and always-fail test keys, and Resend can run in a test mode or behind a fake transport.
- A seed script creates one owner, two customers, sample inquiries, posts and gallery items for local and preview use.

## 4. CI (on every pull request)

**Running now** (`.github/workflows/ci.yml`): install → lint → typecheck → unit tests → build → E2E against the production build (Chromium) → vulnerability audit. **To add** (D-11): axe and WebKit. All must pass to merge. Upload Playwright traces and screenshots when something fails.

## 5. Definition of done

- [ ] Meets the requirement IDs it claims (PR description lists them).
- [ ] Tests added or updated for new logic; CI green.
- [ ] Looks right against the design at 390px and 1280px, light and dark (screenshots in the PR).
- [ ] Keyboard and screen-reader basics checked; axe clean.
- [ ] No new hex values in components; no placeholder text left unmarked.
- [ ] Docs updated if a decision, route, token, env var or data shape changed.
- [ ] CodeRabbit comments resolved or answered (coderabbit.md).

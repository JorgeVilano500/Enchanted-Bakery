# Design system

Status: **Decided** (from the owner-approved boilerplate) unless marked otherwise · Last updated 2027-01-02
Source of truth: [design/reference/enchanted-bakery-boilerplate.html](design/reference/enchanted-bakery-boilerplate.html) (open it in a browser) and [design/reference/enchanted-bakery-homepage.pdf](design/reference/enchanted-bakery-homepage.pdf) (screenshot of the homepage).
Related: [code_style.md](code_style.md) · [PRD.md](PRD.md)

## 1. Rules

1. **Don't change colors, fonts, layout order or copy** unless the owner asks. The owner chose every value below.
2. Each `COMPONENT:` block in the boilerplate becomes **one** React component (§5).
3. Colors come from tokens only. **No hex values in components**; the one exception is the CTA band (§2.2).
4. Placeholder copy and images stay visibly marked until real ones are supplied.
5. Support light and dark mode. **Accent colors stay light in dark mode**: the owner rejected muddy dark reds.
6. Respect `prefers-reduced-motion`. Tap targets are at least 44px.

## 2. Color tokens

Defined once in `app/globals.css` on `:root` using `light-dark()`, with `color-scheme: light dark`. A `data-theme="light|dark"` attribute on `<html>` forces one theme.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--cream` | `#fbf4e6` | `#14261a` | Page background (owner's choice: warm cream) |
| `--cream2` | `#fffaf1` | `#1b3222` | Cards, form, My story band |
| `--sage` | `#bfeaac` | `#1d3d22` | Card green: hero, mission box, contact, coming soon |
| `--leaf` | `#97c27f` | `#3f7a3a` | Swash behind "Enchanted", mission box offset shadow, footer rule |
| `--forest` | `#2f6826` | `#bfeaac` | Headings |
| `--deep` | `#004503` | `#d6f2c7` | 3px borders, active nav, footer background, strong text, links |
| `--ink` | `#1d3a1d` | `#e8f3e0` | Body text |
| `--blush` | `#f4cfcb` | `#5a3438` | Hover tints, "Coming soon" swash |
| `--blush-deep` | `#e8a9a3` | `#e8a9a3` | Offset shadows, focus ring |
| `--lavender` | `#cdbfe6` | `#cdbfe6` | Accent circles in photo placeholders, CTA band (full opacity; owner picked it over dark red and cherry red) |
| `--honey` | `#e0a83e` | `#e0a83e` | **All** primary buttons and carousel arrows |
| `--honey-hover` | `#c98f25` | `#c98f25` | Button hover |
| `--on-honey` | `#2b1d05` | `#2b1d05` | Text on honey |

Shadow tokens (also in `app/globals.css`):

| Token | Value | Used for |
|---|---|---|
| `--btn-shadow` | `0 2px 0 rgba(0,69,3,.2), 0 4px 10px rgba(0,69,3,.22)` | Every `.btn` (honey and line). **Not in the boilerplate HTML**: measured from the approved homepage screenshot (see §13) |
| `--soft-shadow` / `--soft-shadow-hover` | `0 18px 36px` / `0 24px 44px` of `light-dark(rgba(0,69,3,.18), rgba(0,0,0,.45))` / `(.22, .5)` | Story photo and mission box |

### 2.1 Tailwind v4 mapping (D-13, implemented 2026-12-17)

**Tailwind's preflight reset is not loaded.** The approved design is built on browser defaults: the `h1` default bold gives the hero wordmark its weight, and default paragraph margins set section heights. `globals.css` imports only Tailwind's theme and utilities layers. Each token is mapped 1:1 and the default palette is removed, so only brand colors exist:

```css
@import "tailwindcss";

@theme {
  --color-*: initial;                 /* drop Tailwind's default palette (zinc, blue, …) */
}

@theme inline {
  --color-cream: var(--cream);
  --color-cream2: var(--cream2);
  --color-sage: var(--sage);
  --color-leaf: var(--leaf);
  --color-forest: var(--forest);
  --color-deep: var(--deep);
  --color-ink: var(--ink);
  --color-blush: var(--blush);
  --color-blush-deep: var(--blush-deep);
  --color-lavender: var(--lavender);
  --color-honey: var(--honey);
  --color-honey-hover: var(--honey-hover);
  --color-on-honey: var(--on-honey);
  --font-brush: var(--brush);
  --font-bold: var(--bold);
  --font-hand: var(--hand);
  --font-sans: var(--sans);
}
```

The utilities that result are `bg-cream`, `text-forest`, `border-deep`, `font-hand` and so on. Keep the token names identical to the boilerplate's.

### 2.2 The one exception: Contact CTA band

The CTA band keeps the same colors in both themes. Its background is `#cdbfe6` (lavender), body text `#1d3a1d` and heading `#004503`. These three hard-coded values are intentional; leave them as they are.

## 3. Typography

Load with `next/font/google`, expose each as a CSS variable, then set the role variables from it. **Don't copy the boilerplate's Google Fonts `<link>` tag**: `next/font` self-hosts the files, which is faster and sends no visitor data to Google.

| Role var | Font | Used for |
|---|---|---|
| `--brush` | Caveat Brush (fallback Kaushan Script, cursive) | "Enchanted" wordmark, "Coming soon" |
| `--bold` | Kaushan Script (fallback Dancing Script, cursive) | "Bakery" wordmark |
| `--hand` | Dancing Script 500/700 | Nav, section titles, card titles, contact details, footer links |
| `--sans` | Nunito 400/600/700/800 (fallback system-ui) | Body, buttons, labels |

| Element | Spec |
|---|---|
| Body | Nunito 17px / 1.6, `--ink` |
| Wordmark "Enchanted" (hero) | `--brush`, `clamp(60px, 10vw, 128px)`, line-height 1, `--forest` |
| Wordmark "Bakery" (hero) | `--bold`, `clamp(34px, 5vw, 62px)`, margin-top −0.12em, `--forest` |
| Wordmark swash | `--leaf` at 70% opacity, behind "Enchanted", left/right −5%, top 20%, height 50%, radius `6px 14px 8px 18px`, blur 1.5px, faded edges (mask from 0 to 6% and 94% to 100%) |
| Header mini logo | "Enchanted" `--brush` 32px `--forest` + "Bakery" `--bold` 21px `--deep` |
| Nav link | `--hand` 700, 21px, pill, padding 6px 14px, min-height 44px |
| Section h2 | `--hand` 700, `clamp(38px, 5vw, 52px)`, line-height 1.05, `--forest`, centered |
| Hero lede | `--hand` 500, `clamp(24px, 2.6vw, 32px)`, `--deep`, max 24ch |
| Carousel card h3 | `--hand` 700, 30px, `--deep` |
| Mission h3 | `--hand` 700, 36px, `--forest` |
| Contact page h1 | `--hand` 700, `clamp(40px, 5vw, 52px)`, `--forest` |
| Contact details | `--hand` 25px, `--deep` |
| Footer links | `--hand` 23px |
| "Coming soon" | `--brush`, `clamp(54px, 9vw, 104px)`, `--deep`, `--blush` swash behind the lower two thirds |
| Buttons | Nunito 800, 16px |
| Form labels | Nunito 700, 15px, `--deep` |
| Notes | 13px, 75% opacity, centered |

## 4. Layout, shape and depth

- **Container** `.wrap`: max-width 1240px, centered, inline padding `clamp(16px, 4vw, 40px)`.
- **Sections**: block padding `clamp(56px, 8vw, 88px)`; each band ends with a **3px `--deep` bottom border**.
- **Breakpoints**: ≤ 860px stacks hero, story and contact to one column, sets the carousel card to 72% wide and makes the form one column. ≤ 520px shrinks arrows to 44px, sets the card to 76% and moves side cards to ±70%.
- **Radii**: 22px for cards, photo frames and the mission box; 24px for the form; 14px for photos inside carousel cards; 12px for inputs; 999px for pills and buttons.
- **Borders**: 3px `--deep` on section frames, photo frames, mission box and form; 2px `--deep` on carousel cards; 2px `--forest` on inputs; 1.5px `--deep` on photo tags.
- **Offset shadows** (solid, no blur; a signature of the brand):

| Element | Shadow |
|---|---|
| Hero photo | `14px 14px 0 var(--blush-deep)` |
| Focused carousel card | `10px 10px 0 var(--blush-deep)` |
| Contact form | `12px 12px 0 var(--blush-deep)` |
| My story photo | `12px 12px 0 var(--blush-deep), 0 18px 36px light-dark(rgba(0,69,3,.18), rgba(0,0,0,.45))` |
| Mission box | `12px 12px 0 var(--leaf), 0 18px 36px light-dark(rgba(0,69,3,.18), rgba(0,0,0,.45))` |
| Story photo and mission box on hover | lift `translate(-3px, -3px)`; offset becomes 16px; soft shadow becomes `0 24px 44px light-dark(rgba(0,69,3,.22), rgba(0,0,0,.5))` |

## 5. Components

| Component | Spec |
|---|---|
| `Button` | Variants `honey` (default: honey background and border, `--on-honey` text, hover `--honey-hover` and a 1px lift) and `line` (transparent, `--deep` text and border; hover fills `--deep` with `--cream` text). Both carry `--btn-shadow`. Min-height 48px, padding 0 24px, pill. Renders `<Link>` when given `href`, otherwise `<button>`. Group buttons with a wrapping flex row, gap 12px |
| `SiteHeader` | Sticky, `--cream` background, 3px `--deep` bottom border. Mini logo on the left; nav wraps on small screens. Hover gives a `--blush` background; the active link gets a `--deep` background with `--cream` text and `aria-current="page"` |
| `Wordmark` | Swash + "Enchanted" + "Bakery". A `size` prop covers hero, coming soon (`clamp(54px,8vw,96px)` / `clamp(30px,4vw,48px)`) and the mini header/footer logo |
| `IvyCorners` | Two decorative images: top-left `clamp(120px,20vw,280px)` wide, bottom-right `clamp(130px,22vw,300px)`; absolutely positioned, `pointer-events: none`, `alt=""`. Used in Hero, Contact and ComingSoon |
| `PhotoPlaceholder` | 3px `--deep` frame, 22px radius, 4:3 ratio; background `--cream2` with a lavender circle (30% 25%, 18%) and a sage circle (75% 70%, 22%); centered line art; a small pill tag at the bottom left (e.g. "Cake photo goes here"). Swapped for `next/image` once real photos exist |
| `Hero` | Sage band. Grid columns `1fr / 1.15fr`, gap `clamp(24px,4vw,56px)`, min-height `min(74vh, 640px)`. Centered copy: Wordmark, lede, buttons (Contact us / Browse history). Photo with the hero offset shadow; piping-bag art at 44% width |
| `DesignsCarousel` | See §6 |
| `StorySection` | `--cream2` band, h2 "My story". Two equal columns (`align-items: stretch`): photo box (min-height 280px, piping art at 36%) and the mission box (`--sage`, 3px `--deep` border, h3 "My mission", the mission statement, a "Learn more" button pinned to the bottom left). Shadows per §4 |
| `ContactCta` | Lavender band, centered h2, max 50ch paragraph, one honey button. Colors per §2.2 |
| `ContactDetails` | Stands in for `ContactForm` on `/contact`. Same section and two-column layout; the form's frame holds "What to tell us" (h2 36px, left aligned), a short list and one honey button. **New pattern, awaiting approval** |
| `ContactForm` | `--cream2` card, 3px border, 24px radius, blush-deep offset. Two-column grid (one column ≤ 860px); message and select span both columns. Inputs: `--cream` background, 2px `--forest` border, 12px radius, min-height 46px, 16px text (prevents iOS zoom). Status line in `--hand` 22px `--forest`, `aria-live="polite"` |
| `ComingSoon` | Sage, full-height minus header and footer; ivy corners; Wordmark; "Coming soon" with blush swash; page title (`--hand` 700, `clamp(30px,4vw,42px)`); message (max 42ch); piping-bag art (100px); buttons Back to home (honey) and Contact us (line). Props: `title`, `message` |
| `SiteFooter` | `--deep` background, `--cream` text; link columns (auto-fit, min 200px); hover `--blush`; a 1.5px `--leaf` rule above the mini logo, service area and copyright line. At ≤ 860px the service area takes its own row below them |
| `ShareButton` | Placement approved 2026-12-20. **Reusable**: it takes its text color from its surroundings and works on any page with metadata from `pageMetadata()`. "Share this page" plus an 18px share icon, `--hand` 23px, 44px minimum height; in the footer it hovers to `--blush` like the links. It follows the links in the second footer column, in what was an empty row on desktop, so no approved element moves; phones get one extra row. A `role="status"` line below it announces "Link copied." or shows the link when copying fails |
| `ConsentBanner` | **New pattern, awaiting approval** ([screenshots](design/cookie-banner/)). Small card fixed to the bottom, 16px from the edges, max 820px: `--cream2`, 2px `--deep` border, 22px radius, `10px 10px 0 var(--blush-deep)` shadow. Accept and Decline are two `line` buttons of equal width; they stack under the text at ≤ 860px. The page gets extra space at the end while it shows, so it never hides the footer |
| `CookieSettingsButton` | **Awaiting approval with the banner.** "Cookie settings", styled like `ShareButton` and placed under it, in the last empty row of the second footer column. Reopens the banner |

Icons are inline SVG line art: `viewBox="0 0 96 96"` for the treats (48 for contact icons), `fill="none"`, `stroke="currentColor"`, stroke width 2.2–2.4, round caps and joins, `aria-hidden="true"`. The cake, cookie, cupcake and concha paths are in the boilerplate's `<script>` (`icons` object).

## 6. Focus carousel (the owner's request; keep exactly)

- One card is centered and sharp: full opacity, no blur, z-index 3, `10px 10px 0 var(--blush-deep)` shadow.
- The cards directly left and right are **scaled to 0.8, blurred 3px (plus `saturate(.8)`), at 60% opacity**, offset `translateX(∓78%)` (±70% at ≤ 520px), and clickable. On hover they go to 80% opacity and a 1.5px blur.
- All other cards are hidden: opacity 0, `scale(.6)`, no pointer events.
- Card width `min(400px, 62%)` (72% at ≤ 860px, 76% at ≤ 520px). All cards share one grid cell (`grid-area: 1/1`).
- Transitions: `transform .45s cubic-bezier(.3,.7,.3,1)`, plus filter and opacity at .45s.
- **Loops in both directions.** Honey round arrow buttons (52px; 44px at ≤ 520px) on each side, labeled "Previous design" / "Next design". No button shadow on the arrows. The glyph is an inline SVG (not a font character, which renders differently per OS): a thin arrow 0.625em wide (15px at the 24px button font size), 1px stroke, sitting 0.14em (about 3.4px) below center, as in the approved screenshot. The "next" arrow is the same drawing mirrored.
- Clicking a side card brings it into focus. Dots below (44px tap area, 12px ring; the active dot is filled `--deep` with `aria-current`).
- Swipe on touch with a 40px threshold (`touch-action: pan-y` on the stage). Left/Right arrow keys work when the stage has focus.
- Position math (put it in `lib/carousel.ts` and unit-test it): `pos = (index - current + n) % n`; if `pos > n/2`, `pos -= n`. Render `data-pos` = `-1`, `0`, `1`, or hidden.
- Announce `"{title}, {i} of {n}"` in an `aria-live="polite"` region. Hidden and side cards get `aria-hidden="true"`.
- React: `const [current, setCurrent] = useState(0)`; derive each card's position during render.
- Reduced motion: no transitions; position changes happen instantly.

## 7. Dark mode

- Tokens switch via `light-dark()`. Accents (honey, lavender, blush-deep) stay the same and light.
- The piping-bag line art (and any other dark line drawing) gets the `.ink-img` treatment in dark mode: `filter: invert(1) hue-rotate(180deg) brightness(1.5)`.
- The boilerplate supports forcing a theme with `data-theme` but has **no toggle UI**. Adding one is an open owner question. If added, store the choice in `localStorage` (not a cookie) and set the attribute before paint to avoid a flash.

## 8. Motion

Button hover .15s; card lift .2s; carousel .45s with `cubic-bezier(.3,.7,.3,1)`. Under `prefers-reduced-motion: reduce`, turn off all transitions and hover lifts. Any future Three.js decoration doesn't render at all in that mode.

## 9. Accessibility and measured contrast

Measured WCAG 2.x contrast ratios for the token pairs (computed 2026-12-17):

| Pair | Light | Dark |
|---|---|---|
| `--ink` on `--cream` | 11.45 | 13.86 |
| `--ink` on `--sage` | 9.30 | 10.52 |
| `--forest` on `--cream` | 6.13 | 11.79 |
| `--forest` on `--sage` | 4.98 | 8.94 |
| `--deep` on `--sage` | 8.41 | 9.97 |
| `--deep` on `--blush` (nav hover) | 7.90 | 8.77 |
| `--cream` on `--deep` (footer, active nav) | 10.36 | 13.15 |
| `--on-honey` on `--honey` / on `--honey-hover` | 7.68 / 5.81 | same |
| CTA text `#1d3a1d` / heading `#004503` on lavender | 7.28 / 6.58 | same |
| **Focus ring `--blush-deep` vs `--cream` / `--sage`** | **1.80 / 1.46 ✗** | 8.05 ✓ |

All text passes AA (4.5:1). **The light-mode focus ring fails the 3:1 required for focus indicators** (D-17, owner decision). The least visible fix: keep the blush ring but add a thin `--deep` inner ring, e.g. `outline: 3px solid var(--blush-deep); box-shadow: 0 0 0 2px var(--deep);`. Don't change it until the owner approves.

Other rules: semantic landmarks (`header`, `nav aria-label="Main"`, `main`, `footer`); one `h1` per page; decorative images `alt=""`; meaningful photos get real alt text written for that photo; every input has a visible label; errors are linked to their fields with `aria-describedby`; focus is always visible.

## 10. Assets

| File | What | Status |
|---|---|---|
| `public/images/ivy-tl.png` | Top-left ivy corner (512×460) | **Interim reconstruction**: cut from the approved screenshot by subtracting a render of the page without images. Replace with the original transparent PNG when available |
| `public/images/ivy-br.png` | Bottom-right ivy corner (563×496) | **Interim reconstruction**. A few leaves hidden under the hero photo's shadow in the screenshot are missing, which only shows on pages without that photo |
| `public/images/piping.png` | Piping-bag line art (517×822), single ink color `rgb(68,117,52)`; inverted in dark mode | **Interim reconstruction** |
| `app/favicon.ico`, `app/icon.png`, `app/apple-icon.png` | Browser tab, search result and phone home screen icons (16/32/48, 512 and 180px) | The "E" of the dark-mode wordmark on its swash, from the wordmark image the developer supplied 2026-12-20. The full name is unreadable at tab size. Colors are the dark values of `--sage`, `--leaf` and `--forest` |
| `public/share/*.jpg` | Link preview card and phone screenshot for each page | Generated by `npm run share:images`; never edit by hand (architecture.md §12) |

The originals were "cut from the business card" but aren't in the repo. When they arrive: drop them into `public/images/` and update `width`/`height` in `IvyCorners.tsx`, `Hero.tsx` and `StorySection.tsx`. Keep each image's box the same size (the CSS sets display widths), so placement doesn't change. The reference HTML in `design/reference/` also expects the three PNGs next to it.

## 11. Voice and tone

Warm, cozy and a little magical ("enchanted"), while staying concrete about how ordering works. Short sentences. Talk to the customer as "you". Avoid pressure tactics, fake scarcity and superlatives that can't be backed up ("best in the Bay"). **"I" or "we" is open (D-18)**: the mission statement says "we/our", while "My story" and "My mission" say "my". Don't make them match on your own; the owner decides.

## 12. How fidelity is checked

The homepage screenshot (`enchanted-bakery-homepage.pdf`) is a single 2560×6182 JPEG: the page at **1280px wide, 2× pixel density, light mode**, 3091px tall. To check the build, render `/` with Playwright at the same settings and compare it pixel by pixel. Expect differences only where text is rasterized (the screenshot came from a different OS) and from JPEG noise. Any shifted edge, missing shadow or color change is a real bug.

## 13. Differences between the screenshot and the boilerplate HTML

Where the two disagree, the screenshot (what the owner approved by eye) wins:

1. **Buttons have a shadow** (`--btn-shadow`); the HTML has none.
2. **Carousel arrow glyph** is thin and small (§6). The HTML leaves the font to the OS.
3. **My mission box** shows the official mission statement instead of the placeholder paragraph and its "Placeholder story" note (PRD FR-H3). The box is about 12px shorter as a result.

## 14. Not designed yet

Blog list and post, gallery grid and large view, FAQ, sign-in, owner admin, customer threads, 404, form error states, loading states. Build these from the existing pieces: `--cream2` cards with 2–3px `--deep` borders, 22px radius, a blush-deep offset shadow on the item in focus, `--hand` headings, honey primary buttons. **Show the developer a screenshot for approval before shipping a new pattern**, then document it here.

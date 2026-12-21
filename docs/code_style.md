# Code style

Status: Draft v0.1 · Last updated 2026-12-20
Related: [architecture.md](architecture.md) · [design_system.md](design_system.md) · [testing.md](testing.md)

## 1. Tooling

| Tool | Setting | Status |
|---|---|---|
| Package manager | npm; commit `package-lock.json` | **Decided** (D-10) |
| Node | 24.x, pinned by `engines.node` in `package.json`. Vercel and GitHub Actions both read it, so change it only there | **Decided** |
| TypeScript | `strict: true` (already on). `npm run typecheck` generates route types, then runs `tsc --noEmit`; runs in CI | **Decided** |
| ESLint | `eslint.config.mjs` with Next core-web-vitals + TypeScript (already set up). Zero warnings in CI | **Decided** |
| Prettier | Add `prettier` + `prettier-plugin-tailwindcss` (sorts class names). Defaults, `printWidth: 100` | Proposed |
| Path alias | `@/*` maps to the repo root (already in `tsconfig.json`): `import { Button } from '@/components/Button'` | **Decided** |

`npm run check` runs lint, typecheck and build together. Scripts to add when the tools arrive: `"format": "prettier --write ."`, `"test"`, `"test:e2e"` (testing.md).

Dependencies: keep `next`, `react` and `react-dom` on exact versions, as they are now. Every new dependency needs a one-line reason in the PR, and a docs update if it changes the stack table in architecture.md.

## 2. TypeScript

- No `any`. Use `unknown` and narrow it. No non-null `!` unless the line has a comment explaining why it's safe.
- Use `type` for props, unions and data shapes. Let inference handle locals; annotate exported function return types.
- Model choices as string-literal unions or `as const` arrays, not `enum`s:
  ```ts
  export const TREATS = ['custom_cake', 'cookies', 'cupcakes', 'stuffed_conchas', 'assortment'] as const;
  export type Treat = (typeof TREATS)[number];
  ```
- Derive types from Zod schemas (`z.infer<typeof inquirySchema>`) instead of writing them twice.
- Content files in `content/en/` are typed arrays and objects (`export const designs: Design[] = [...]`).

## 3. React and Next.js

- **Server Components by default.** Add `'use client'` only for state, effects, browser APIs or event handlers, and push it down to the smallest component that needs it.
- Function components only. **Named exports** for components (`export function Hero()`). Default exports only where Next requires them (`page.tsx`, `layout.tsx`, `not-found.tsx`, `error.tsx`, `loading.tsx`, `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`).
- One component per file. The filename matches the component (`DesignsCarousel.tsx`).
- Props: `type HeroProps = {...}` above the component. Accept `className` only when a parent really needs to adjust layout.
- Pass server data into client components as plain, serializable props. Never pass secrets, full DB rows or functions.
- Await `params` and `searchParams` (they're Promises in Next 16). Use the `PageProps<'/route'>` helpers.
- Read runtime data (cookies, headers, session) inside `<Suspense>` boundaries; this is required with Cache Components.
- Use `<Link>` for internal navigation and `next/image` for photos. Never use raw `<a href="/…">` or `<img>` for content photos. Decorative PNGs may use `next/image` with `alt=""`.
- Use `useActionState` for form submission state. Avoid client-side `fetch` to our own server when a Server Action fits.
- Keep effects rare. Derive values during render (e.g. carousel positions from `current`).

## 4. Server Actions pattern

```ts
// app/(site)/contact/actions.ts
'use server';

import { z } from 'zod';
import { inquirySchema } from '@/lib/validation/inquiry';
import type { ActionResult } from '@/lib/types';

export async function submitInquiry(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = inquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    // Zod 4 API; on Zod 3 use parsed.error.flatten().fieldErrors
    return { ok: false, error: 'Please check the highlighted fields.', fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  // spam check → rate limit → save → notify (architecture.md §4.1)
  return { ok: true };
}
```

```ts
// lib/types.ts
export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };
```

Order inside every action: **authenticate, authorize, validate, act, invalidate cache, return**. Expected failures return `{ ok: false }`; only truly unexpected errors throw. Never return a raw database error to the client.

## 5. Styling

- Styles come from **design tokens** (design_system.md §2). No hex, rgb or hsl values in components, except the CTA band.
- **Components from the approved design use co-located CSS Modules** (`Hero.module.css`), ported rule for rule from the boilerplate HTML, so the build stays pixel-identical. Don't "translate" them into Tailwind classes.
- When one component restyles another, use a variant class with **two-class specificity** (`.photo.hero`, `.hero .inner`), never a single class that depends on stylesheet order. Next.js merges CSS chunks, and import order isn't a reliable tiebreaker.
- New UI with no approved design may use Tailwind utilities that point at tokens: `bg-sage text-forest border-deep font-hand`. The default palette is removed (`bg-zinc-50` doesn't exist), and **preflight isn't loaded**, so browser default styles apply.
- Global CSS (`app/globals.css`) holds the tokens, the Tailwind setup, base element styles from the boilerplate, shared classes (`.wrap`, `.band`, `.note`, `.sub`, `.ink-img`), and the reduced-motion rule.
- Decorative and placeholder images use `next/image` with explicit `width`/`height` and `height: auto` in CSS. Above-the-fold images use `loading="eager"` (`priority` is deprecated in Next 16).
- Mobile-first. Use the design's breakpoints (860px, 520px) and its `clamp()` sizes exactly; don't round them.
- Don't use `!important`, except inside the reduced-motion rule copied from the boilerplate.

## 6. Accessibility rules for code

- Use the semantic element first (`button` for actions, `a`/`Link` for navigation, `ul` for lists, `form`/`label` for forms). ARIA only fills gaps.
- Every interactive element is reachable by keyboard and at least 44 × 44px.
- `aria-current="page"` on the active nav link; `aria-live="polite"` for the carousel announcement and form status.
- Images: decorative `alt=""`; content photos get specific alt text ("Three-tier sage green cake with piped ivy", not "cake image").
- Respect `prefers-reduced-motion` in CSS and in any JS animation.

## 7. Naming

| Thing | Convention | Example |
|---|---|---|
| Components | PascalCase file and export | `ContactForm.tsx`, `export function ContactForm` |
| Hooks | `useX`, camelCase file | `useCarousel.ts` |
| Utilities, lib modules | camelCase | `lib/carousel.ts`, `getPosition()` |
| Route folders | kebab-case (matches URLs) | `app/(site)/delivery-process/` |
| Constants | `SCREAMING_SNAKE_CASE` for fixed values | `CONTACT_EMAIL`, `TREATS` |
| DB tables and columns | snake_case, plural tables | `inquiries.date_needed` |
| CSS Modules classes | camelCase | `styles.slide` |
| Env vars | `SCREAMING_SNAKE_CASE`, `NEXT_PUBLIC_` only for public values | `RESEND_API_KEY` |

## 8. Copy in code

- **All user-facing copy lives in `content/en/`** (typed `as const` modules), including lists like designs, coming-soon pages and FAQ, plus form errors and email text. Components import it; they don't hard-code sentences. This keeps a Spanish version possible later (D-08, architecture.md §10).
- The public email and phone live in `lib/contact.ts`; never retype them.
- Format dates with `Intl.DateTimeFormat(locale, …)`, never by string building.
- Mark placeholder copy with a `// PLACEHOLDER: owner to supply` comment, plus the visible note in the UI.
- Never invent testimonials, prices, addresses or awards (PRD §8).

## 9. Comments and docs

- Comments explain **why**, not what. Link the requirement where it helps: `// FR-C4: success only after save`.
- When a change affects anything documented in `docs/`, update the doc in the same PR.

## 10. Git

- Branches: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
- Commits: [Conventional Commits](https://www.conventionalcommits.org) (`feat(contact): save inquiry before emailing owner`).
- Small PRs that do one thing. A UI change includes a screenshot (light and dark, mobile and desktop).
- Never commit `.env*` files, real customer data, or the owner's private photos without her OK.

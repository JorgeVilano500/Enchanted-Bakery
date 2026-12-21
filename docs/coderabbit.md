# CodeRabbit: automated PR review

Status: **Decided** (D-12, 2026-12-17): GitHub repo coming soon, CodeRabbit added after it. The config below is Proposed · Last updated 2026-12-17
Related: [code_style.md](code_style.md) · [Security.md](Security.md) · [testing.md](testing.md)

## 1. What it's for

CodeRabbit reviews each pull request and leaves a summary plus line comments. Here it is a second pair of eyes for one developer, and it should enforce **our** rules (these docs), not generic preferences. It doesn't replace tests, the owner's approval of visible changes, or the developer's judgment.

## 2. Setup steps

1. Push the repo to GitHub (private is fine).
2. Install the CodeRabbit GitHub App on that repo only (not the whole account).
3. Add `.coderabbit.yaml` (below) at the repo root.
4. Check the current plan against the **$0 budget** (D-04). CodeRabbit is free for public open-source repos; for private repos the free tier may cover only PR summaries, with full line-by-line reviews on a paid plan. Options: keep the repo private and accept what the free tier gives, or make it public. Public is workable here: the code holds no secrets, and the email and phone in it are already on her business card. But it exposes the code and docs, so the owner should agree first.
5. Open a small PR to confirm it reviews and picks up the guidelines.

## 3. Proposed `.coderabbit.yaml`

Check keys against the official schema (the first line enables editor autocomplete) before committing; CodeRabbit's options change over time.

```yaml
# yaml-language-server: $schema=https://coderabbit.ai/integrations/schema.v2.json
language: en-US
tone_instructions: "Be concise and specific. Cite the doc in docs/ that a rule comes from. Skip style nits that Prettier or ESLint already catch."
reviews:
  profile: assertive
  request_changes_workflow: false
  high_level_summary: true
  poem: false
  review_status: true
  auto_review:
    enabled: true
    drafts: false
  path_filters:
    - "!**/package-lock.json"
    - "!docs/design/reference/**"
    - "!public/**/*.png"
  path_instructions:
    - path: "**/*.{ts,tsx}"
      instructions: |
        Follow docs/code_style.md. Server Components by default; flag unnecessary 'use client'.
        Next.js 16: params/searchParams are Promises; proxy.ts not middleware.ts; Cache Components
        ("use cache", cacheTag, updateTag); no dynamic/revalidate segment exports; no Pages Router APIs.
        No `any`. Named exports except where Next requires default exports.
    - path: "{app,components}/**/*.{tsx,css}"
      instructions: |
        Follow docs/design_system.md. Flag any hex/rgb/hsl color outside app/globals.css token definitions
        (the only allowed exception is the ContactCta band). Flag Tailwind default palette classes.
        Flag changes to copy, colors, fonts or section order that the PR description doesn't say the owner approved.
        Check accessibility: labels, alt text (decorative = alt=""), 44px tap targets, aria-current, focus-visible,
        prefers-reduced-motion.
    - path: "app/**/actions.ts"
      instructions: |
        Every Server Action must authenticate, authorize, validate with Zod, then act, in that order (docs/Security.md §2).
        Success may only be returned after the save succeeded. No personal data in logs. No raw DB errors returned.
    - path: "{lib/db,lib/auth,supabase}/**"
      instructions: |
        Files using secrets must import 'server-only'. New tables must enable RLS with policies in the same migration.
        The public key must never be able to insert into inquiries. Customers may only access their own rows.
    - path: "app/(admin)/**"
      instructions: "Owner-only. requireOwner() must run in the layout AND in every action. Non-owners get 404."
    - path: "**/*.test.{ts,tsx}"
      instructions: "No real names, emails or phone numbers in fixtures; use example.com. Prefer role/label queries over test IDs."
    - path: "docs/**/*.md"
      instructions: |
        Check that docs stay consistent with each other and with the decision log in docs/README.md.
        A changed decision must update the log. No secrets or customer data in docs.
  tools:
    eslint:
      enabled: true
    gitleaks:
      enabled: true
    markdownlint:
      enabled: true
chat:
  auto_reply: true
knowledge_base:
  code_guidelines:
    enabled: true
    filePatterns:
      - "AGENTS.md"
      - "docs/code_style.md"
      - "docs/design_system.md"
      - "docs/Security.md"
      - "docs/architecture.md"
      - "docs/testing.md"
```

## 4. What should block a merge vs. what's a nit

**Block** (request changes, or the developer doesn't merge):
- Missing auth, authorization or validation in an action; RLS missing or too broad; secrets exposed to the client or logs.
- Showing success before the backend confirms.
- Invented copy (testimonials, prices, addresses, awards) or unmarked placeholders.
- Design changes to colors, fonts, order or copy without owner approval noted in the PR.
- Accessibility regressions (lost labels, focus, keyboard access, contrast).
- Personal data sent to a new third party without a privacy-consent.md update.

**Nit** (fine to batch or skip): naming, small refactors, comment wording, test structure.

## 5. For AI agents handling CodeRabbit comments

1. Read each comment and **check it against these docs and the code**. Don't apply suggestions blindly; CodeRabbit can be wrong or out of date about Next.js 16 APIs.
2. If the comment is right, fix it with a test where it makes sense, and reply with what changed.
3. If it's wrong or conflicts with a **Decided** item in the docs, reply with the doc reference and leave the code as it is.
4. Never resolve a security comment without either a fix or a written reason.
5. If a comment shows the docs are unclear, propose a docs update in the same PR.
6. Re-request review after pushing fixes (`@coderabbitai review`).

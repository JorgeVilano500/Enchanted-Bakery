# Customer accounts and messaging

Status: Phasing **Decided** (D-01, 2026-12-17: email first, accounts later). Phase 3 details below are Proposed · Last updated 2026-12-17
Related: [PRD.md](PRD.md) · [Security.md](Security.md) · [privacy-consent.md](privacy-consent.md) · [architecture.md](architecture.md) §5

## 1. Why this exists

Customers ask the owner for custom work, and each order involves some back and forth: dates, flavors, inspiration photos, a quote, pickup details. Today that's scattered across email, texts and DMs. The goal is **one conversation per order, kept in one place**, with as little friction as possible for customers who might order once a year.

The site handles no transactions, so accounts never store payment details.

## 2. Phased approach (**Decided**, D-01)

| Phase | What customers do | What the owner does |
|---|---|---|
| 1 | Send the contact form. No account | Gets an email with every detail, Reply-To set to the customer; replies from Gmail |
| 2 | Same as Phase 1 | Also sees every inquiry in `/admin`: status, private notes, archive |
| 3 | Optionally sign in to see their inquiries and message the owner, with photos | Replies in the admin inbox; customers get email notifications |

Phase 1 needs no accounts at all and still works if Phase 3 never ships.

## 3. Roles and permissions

| Action | Visitor | Customer (signed in) | Owner |
|---|---|---|---|
| Browse public pages, blog, gallery | ✓ | ✓ | ✓ |
| Send an inquiry | ✓ | ✓ (prefilled) | – |
| See an inquiry and its thread | – | **own only** | all |
| Post a message or photo in a thread | – | own, while the thread is open | all |
| Change inquiry status | – | cancel own | ✓ |
| Private notes on an inquiry | – | – | ✓ |
| Write, publish, edit posts and gallery | – | – | ✓ |
| Block a customer | – | – | ✓ |
| Delete own account and data | – | ✓ | by request to the developer |

There is exactly **one owner account**. The role is stored in the database (`profiles.role`), never decided by the client. Leave room for a second admin ("helper") later without building it now.

## 4. Sign-in (Proposed)

**Customers: passwordless.**
- Email one-time code (6 digits) as the main method. Codes work better than magic links on phones, where links often open in the wrong browser or an in-app browser.
- Optional "Continue with Google".
- No passwords to forget or leak.
- An account is created on first successful sign-in. Name and phone are optional profile fields.

**Owner: strong sign-in.**
- Email code **plus a required second factor** (an authenticator app via TOTP, or a passkey if the auth provider supports it).
- Only the email listed as owner in the database can get the owner role.
- Admin sessions expire after 7 days of inactivity; re-check the second factor for sensitive actions (exporting or deleting data).

Sessions use secure, httpOnly cookies (Security.md §3).

## 5. Inquiries and threads (Phase 3)

### 5.1 Linking guest inquiries

When someone signs in with a verified email, every inquiry submitted with that same email (compared case-insensitively) and not yet linked gets `customer_id` set to them. This is safe only because the code proves they own the email. Never link on an unverified email.

### 5.2 Status lifecycle

```
new ──▶ replied ──▶ quoted ──▶ booked ──▶ completed
  │        │           │          │
  └────────┴───────────┴──────────┴──▶ declined (owner) / cancelled (customer or owner)
```

- `archived_at` hides an inquiry from the inbox without deleting it.
- A thread stays open for messages until 30 days after `completed`, `declined` or `cancelled`. After that it's read-only, and the customer can start a new inquiry.

### 5.3 Messages

- Asynchronous: no typing indicators or presence. The page refreshes or polls gently while open (e.g. every 20 s while the tab is visible). Realtime subscriptions are optional and come later.
- Text up to 5000 characters, shown as plain text (no HTML or Markdown), with line breaks kept and links auto-detected.
- Photo attachments: JPEG, PNG or WebP, at most 10 MB each and 6 per message. The server re-encodes them and strips location data (Security.md §6). Stored privately; shown through short-lived signed URLs.
- Messages can't be edited. The author can delete one within 10 minutes; after that only the owner can remove it.

### 5.4 Notifications (Proposed)

| Event | Who gets an email | Contents |
|---|---|---|
| New inquiry | Owner | Full details (it's her own inbox), Reply-To the customer |
| Customer posts a message | Owner | At most one email per thread every 10 minutes: "New message from {name} about their {treat} for {date}" plus a link |
| Owner posts a message | Customer | "Enchanted Bakery replied about your {treat} inquiry" plus a link. **No message text**, so private details don't sit in forwarded or shared inboxes |
| Status changes to `booked` | Customer | Short confirmation with the date |

Every email includes a link to manage notification settings. These are transactional emails, not marketing (privacy-consent.md §3).

## 6. Owner inbox (`/admin`) requirements

- Designed for a phone first. List sorted by **unread first, then soonest date needed**.
- Filters: status, treat, "date needed within 14 days".
- Each row shows name, treat, date needed, status, last message time, and an unread dot.
- Inquiry view: details, thread, photos, private notes, status menu, "Reply by email" fallback, archive, block sender.
- Empty states and errors written in the brand voice.

## 7. Account settings (customers)

- Edit name and phone. Changing the email requires verifying the new address.
- Notification preferences.
- **Download my data** (JSON with their inquiries and messages) and **Delete my account**. Deletion removes the profile, inquiries, messages and attachments within 30 days and signs them out everywhere. The owner sees "deleted customer" on anything kept for legal reasons (none expected) (privacy-consent.md §7).

## 8. Abuse and edge cases

- Blocked customers can't send messages or new inquiries. The form shows a neutral error with the public email address.
- Rate limits: 5 inquiries per email per day; 10 sign-in codes per email per hour; 60 messages per user per hour.
- Duplicate inquiries (same email and date within 10 minutes) are merged into one in the inbox.
- If an email bounces, flag the inquiry so the owner tries the phone number.

## 9. Open questions

- Phase 3 timing: after Phase 2 is stable and the owner is comfortable with the admin inbox.
- Should customers be able to attach photos in the **first** contact form (Phase 1), or only later in the thread (Phase 3, proposed)?
- Does the owner want SMS notifications? Not planned: it adds cost and US carrier registration (A2P 10DLC) work.
- Will a helper ever need admin access?

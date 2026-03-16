# Financy — Product Backlog

> Managed by the Product Owner. Updated by Claude after feature completion.
> Sizes: XS (< 1hr) · S (half day) · M (1 day) · L (2-3 days) · XL (week+)
> Status: 🔲 Todo · 🔄 In Progress · ✅ Done · 🚫 Blocked

---

## Priority Order (Epics)

1. **Auth** — must precede Plaid; tokens and data must be user-scoped
2. **Plaid Integration** — foundational data layer; unblocks all widgets and analytics
3. **Dashboard & Widgets** — surface Plaid data; core UX
4. **Data & Analytics** — insights on top of Plaid data
5. **AI Assistant** — elevated from icebox; core product differentiator

---

## Epic: Auth

> Plaid access tokens are sensitive and must be tied to a user identity from day one. \
> Tech debt and completion notes: Auth is wired for one user only (lucaschen055@gmail.com) and will need to be updated for production grade login.

| Status | Story | Size |
|--------|-------|------|
| ✅ | As a user, I want to sign in with a secure account so that my financial data is private to me. | L |
| ✅ | As a user, I want my connected accounts and transactions scoped to my identity so that no data leaks between users. | M |
| ✅ | As a user, I want to stay signed in across sessions so that I don't have to log in every visit. | S |

---

## Epic: Plaid Integration

> Core data pipeline. Everything downstream depends on this being solid and read-only. This effort should ensure end-to-end works in a sandbox environment, and real financial data cannot be changed, only read if necessary. Prefer mocked data. \
> Tech debt: Sandbox-first implementation. `PLAID_ENV` in `.env.local` controls environment. Access tokens stored plaintext in sandbox; encrypt with AES-256-GCM before production.

| Status | Story | Size |
|--------|-------|------|
| ✅ | As a user, I want to connect my bank accounts, brokerage accounts, credit cards, via Plaid Link so that Financy can read my financial data. | L |
| ✅ | As a user, I want my Plaid access token stored securely server-side so that my credentials are never exposed. | M |
| ✅ | As a user, I want to see my connected accounts (checking, savings, credit) so that I know what's linked. | M |
| ✅ | As a user, I want my transactions fetched from Plaid so that the dashboard shows real data. | M |
| ✅ | As a user, I want to refresh my Plaid data on demand so that I see up-to-date balances and transactions. | S |
| ✅ | As a user, I want to disconnect a linked institution so that I can revoke Financy's access. | S |

---

## Epic: UI & Components

> Plaid integration UI: display connected accounts, manage disconnections, improve connect flow feedback.

| Status | Story | Size |
|--------|-------|------|
| ✅ | As a user, I want a structured UI experience I will use #2B85B1 and #E6AB6B often as primary and secondary colors. #771851 for accents and #D5DFF1 for backgrounds. Use its inverse for dark mode. Ensure button colors follow UX patterns using your discretion based on the color palette. Give the site a modern, inviting and sleek feel. | M |
| ✅ | As a user, I want an expandable sidebar drawer for my menu with, institution information, and settings. Move the institution information out of settings, add a plus button to add institutions. Change its flow so that the button click will trigger plaid, rather than needing another click in the current user flow. The top should be Financy with a temporary icon. The menu should be triggered based on best ux practices. | M |
| ✅ | As a user, I want a streamlined settings flow so I can easily customize my preferences. There should be a dark mode toggle for now | M |
| ✅ | As a user, I want the "Connect Bank Account" button to show account information after connecting so that I have clear feedback the action succeeded. | S |

---

## Epic: Dashboard & Widgets

> Draggable layout redesigned with edit mode, 3×3 grid, real Plaid data, and layout persistence.

| Status | Story | Size |
|--------|-------|------|
| ✅ | As a user, I want a draggable components of fixed sizes. Implement for desktop view for now, leave it open for mobile and tablet. Components take up one or two of the 3x3 virtual grid on the screen, and size 2 components can be vertical or horizontal. See below for initial widgets to add. | L |
| ✅ | As a user, I want widget positions to persist across sessions so that my layout is remembered in the database. This will go into the refactoring work for DraggableComponent. | M |
| ✅ | As a user, I want a Net Worth widget showing total assets and liabilities from my linked accounts. Size 2 component. | M |
| ✅ | As a user, I want a Recent Transactions widget showing my latest activity across all accounts. Size 1 component. | M |
| ✅ | As a user, I want a Spending by Category widget so that I can see where my money is going. Size 2 component. | M |
| ✅ | As a user, I want a Balances widget showing current balance per account. Size 1 component. | S |
| ✅ | As a user, I want a Cash Flow widget showing income vs. spending over a selected period. Size 1 component | L |

---

## Epic: Data & Analytics

> Plaid provides transaction categories natively — lean on that rather than building a classifier.

| Status | Story | Size |
|--------|-------|------|
| 🔲 | As a user, I want transactions categorized automatically using Plaid's category data so that I don't have to tag things manually. | S |
| 🔲 | As a user, I want to set monthly budget limits per category so that I can track overspending. | M |
| 🔲 | As a user, I want to see spending trends over time so that I can identify patterns. | L |
| 🔲 | As a user, I want a monthly summary of income and expenses so that I can review each month at a glance. | M |

---

## Epic: AI Assistant

> Core product differentiator — financial literacy and dashboard explanation powered by AI.

| Status | Story | Size |
|--------|-------|------|
| 🔲 | As a user, I want to ask questions about my dashboard in plain English so that I can understand my financial picture without being a finance expert. | L |
| 🔲 | As a user, I want AI-generated insights surfaced on my dashboard (e.g. "You spent 30% more on dining this month") so that I notice trends without digging. | L |
| 🔲 | As a user, I want the AI to explain financial terms and concepts in context so that I can improve my financial literacy. | M |

---

## Pre-Production

> Security, performance, and data reliability hardening before moving from sandbox to production environment.

| Status | Story | Size |
|--------|-------|------|
| 🔲 | As an engineer, I want Plaid access tokens encrypted at rest with AES-256-GCM so that credentials are protected if the database is compromised. | M |
| 🔲 | As an engineer, I want transaction sync cursors persisted to the database so that incremental syncs work correctly across multiple requests and sessions. | M |
| 🔲 | As an engineer, I want client-side caching of account/balance data with cache invalidation so that we reduce Plaid API calls and improve dashboard performance. | M |
| 🔲 | As a user, I want multi-user authentication support so that I can safely invite family or share accounts without exposing other users' data. | L |

---

## Deprecated

> These stories are no longer aligned with the new architecture. Archived for reference.

| Story | Reason |
|-------|--------|
| Upload financial documents (PDF) | Replaced by Plaid live data |
| Upload progress indicator | N/A — no uploads |
| Parse PDFs via Cloud Function | Deprecated — GCloud removed |
| List / delete uploaded documents | N/A — no document store |
| Extract transaction data from PDFs | Replaced by Plaid transactions API |

---

## Icebox

- Mobile-responsive dashboard layout
- CSV / PDF export of transaction history
- Email digest of monthly spending summary
- Support for multiple Plaid environments (sandbox → production)

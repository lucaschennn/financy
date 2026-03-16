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
| 🔲 | As a user, I want to see a list of my connected institutions on the dashboard so that I know what accounts are linked. | M |
| 🔲 | As a user, I want to disconnect a linked institution from the UI so that I can revoke Financy's access without re-linking. | S |
| 🔲 | As a user, I want the "Connect Bank Account" button to show account information after connecting so that I have clear feedback the action succeeded. | S |
| 🔲 | [Template] Component: {component name} — {purpose and user need} | ? |

---

## Epic: Dashboard & Widgets

> Draggable layout is already built. Stories here focus on wiring real Plaid data into widgets.

| Status | Story | Size |
|--------|-------|------|
| ✅ | As a user, I want a draggable dashboard so that I can arrange widgets to my preference. | L |
| 🔲 | As a user, I want widget positions to persist across sessions so that my layout is remembered. | M |
| 🔲 | As a user, I want a Net Worth widget showing total assets and liabilities from my linked accounts. | M |
| 🔲 | As a user, I want a Recent Transactions widget showing my latest activity across all accounts. | M |
| 🔲 | As a user, I want a Spending by Category widget so that I can see where my money is going. | M |
| 🔲 | As a user, I want a Balances widget showing current balance per account. | S |
| 🔲 | As a user, I want a Cash Flow widget showing income vs. spending over a selected period. | L |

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

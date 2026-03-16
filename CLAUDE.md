# Financy — Claude Context

## Team Roles

| Role | Human/AI |
|------|----------|
| Product Owner & Lead Designer | Lucas (human) |
| Development Team | Claude |

Lucas defines what to build and how it should look/feel. Claude implements features, organizes stories, and reviews code.

---

## Project Overview

**Financy** is a personal finance dashboard built with Next.js 16 and React 19 with an emphasis on customizability. The old version has users upload financial documents (PDFs) which are stored in Google Cloud Storage and parsed by a Cloud Function. The dashboard displays widgets in a draggable grid layout. The new rewrite will move to connecting with financial institutions via plaid over uploading documents, ensuring it is READ-only to secure my real financial data as this cannot be mocked at the service level. Financy will integrate with AI to assist users with understanding their dashboard and providing financial literacy information.

### Stack

- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS 4
- **Backend**: Next.js API routes (Node.js), Plaid API, 
- **Styling**: Tailwind CSS with CSS variable-based theming, dark mode support. #2B85B1 and #E6AB6B often as primary and secondary colors. #771851 for accents and #D5DFF1 for background.

### Key Directories

```
src/
  app/           — Next.js app router pages and API routes
  components/    — Reusable React components
  lib/           — Utility functions and services
parse-docs-gcloud/ — Cloud Function for PDF parsing (skeleton, needs implementation) (deprecated)
docs/            — Project documentation, backlog, design notes
```

### Current Features

- Dashboard with draggable/resizable widgets (Statistics, Recent Activity, Performance, Tasks)
- File upload modal → Google Cloud Storage via signed URLs
- Document viewer modal listing GCS bucket contents
- Cloud Function skeleton for PDF parsing triggered by GCS uploads

---

## Conventions

- Use JSX (not TSX) — project is JavaScript, not TypeScript
- Tailwind CSS for all styling — no inline styles
- App Router conventions for Next.js routes
- API routes live in `src/app/api/`
- Components are in `src/components/`, utilities in `src/lib/`
- Keep components focused; extract logic into `lib/` when reusable

---

## Custom Commands

| Command | Purpose |
|---------|---------|
| `/build` | Build a feature from a user story or description |
| `/review` | Review code changes for quality, correctness, and design alignment |
| `/story` | Add or refine a user story in the backlog |
| `/backlog` | View and prioritize the current backlog |

---

## Backlog

See [docs/backlog.md](docs/backlog.md) for the full user story backlog.

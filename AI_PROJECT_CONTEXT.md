# Pledgy Project Context

## Overview
- Full-stack Next.js 15 App Router application that helps Patreon creators distribute gated content and manage supporters.
- Back end logic lives inside the app directory (`src/app`) via server components, API routes, and Next.js Server Actions.
- Data is persisted with Prisma ORM against PostgreSQL; files and images are stored in S3-compatible object storage.
- Authentication is powered by NextAuth using the Patreon OAuth provider, with additional billing via Stripe and product analytics through PostHog.

## Tech Stack & Conventions
- TypeScript everywhere with `strict` mode and `noUncheckedIndexedAccess`; JSX files sit under `src/`.
- Path aliases (`@/*`, `@/public/*`) are configured in `tsconfig.json`.
- Tailwind CSS (see `tailwind.config.ts`) plus shadcn-inspired UI components under `src/components/ui`. `cn()` in `src/lib/utils.ts` wraps `clsx`+`tailwind-merge`.
- Logging is handled by Winston (`src/server/logger.ts`). Environment variables are validated with `@t3-oss/env-nextjs` in `src/env.js`.

## Authentication & Authorization
- `NextAuth` is configured in `src/server/auth/config.ts` with the Patreon provider and Prisma adapter; sessions use JWT strategy and expose `session.accessToken`, `session.user.id`, and `session.user.creatorCampaignId`.
- Server-side code should call `auth()` or `validateSession()` from `src/lib/auth.ts` before accessing protected resources; unauthenticated users are redirected to `/`.
- Authorization combines membership data with internal records:
  - `extractAllowedCampaigns()` (`src/lib/utils.ts`) reads manually granted access.
  - `isItemPermittedForUser()` (`src/data/permissions.ts`) and `fetchItem()` (`src/lib/items.ts`) ensure the current user can view/download content.

## Data Model Highlights (`prisma/schema.prisma`)
- `User`: stores Patreon-linked accounts, allowed campaign overrides, Stripe subscription fields, and storage counters.
- `Item`: creator-uploaded content with metadata (campaign, month/year, reward tiers, tags, status).
- `File`: individual uploaded assets linked to both `User` and `Item`, tracking size, type (`image`/`file`), and order.
- `Campaign`: Patreon campaign snapshots used for entitlement and previews.
- `Storage`: aggregated storage usage per user; updated via helpers in `src/lib/files.ts`.

## Storage & File Handling
- S3 client singleton is defined in `src/server/s3.ts`; both file and image buckets are supported (`env.S3_BUCKET`, `env.S3_BUCKET_IMAGES`).
- Multipart uploads are orchestrated through API routes:
  - `POST /api/files/upload/start|parts|complete` for generic files.
  - `POST /api/images/upload/start|parts|complete` for image bucket uploads (supports `noSave` for temporary usage).
- Client hook `useUpload()` in `src/hooks/use-upload.tsx` streams files in 10 MB chunks (`CHUNK_SIZE` from `src/data/constants.ts`) and coordinates the multipart sequence.
- `src/lib/files.ts` provides helpers to link uploads to items, reorder images, update storage quotas, and clean up removed assets.
- Downloads are streamed and authorized via `/api/files/[...url]`, `/api/files/all`, and `/api/images/all`, with optional ZIP bundling using `archiver`.

## Server Actions & Mutations
- Server-side mutations live under `src/actions/` and always start with `"use server"`.
  - `createDraft`, `editItem`, `publishItem`, `unpublishItem`, `deleteItem` manage `Item` lifecycle and enforce authentication.
  - `sendFeedback` records user feedback entries.
- Actions typically log with Winston and invalidate relevant routes using `revalidatePath`.
- When adding new actions, reuse the pattern: authenticate via `auth()`, log intent, validate inputs (Zod schemas are under `src/schemas/`), perform Prisma operations, and return `{ success, errors?, data? }`.

## Data Fetching & Campaign Logic
- Patreon data loaders reside in `src/lib/patreon.ts` and are wrapped in `cache()` to memoize results per request.
- Reward and entitlement filtering is handled by:
  - `buildEntitlementWhere()` (`src/lib/db-helper.ts`) for tier-based access.
  - `buildLoyaltyWhere()` (`src/lib/loyalties.ts`) for loyalty reward unlocks.
  - `getPatreonUser()` parses raw API responses into `PledgeData` structures (`src/schemas/UserPatreon.ts`).
- `fetchAccessibleItems`, `fetchItem`, and `fetchAll` (`src/lib/items.ts`) centralize Prisma queries with the entitlement logic above.

## Providers & Global State
- `RootLayout` (`src/app/layout.tsx`) wraps pages with:
  - `PostHogProvider` (`src/providers/posthog-provider.tsx`) and `PostHogIdentify` (`src/providers/posthog-identify.tsx`) for analytics.
  - `ThemeProvider` (`src/providers/theme-provider.tsx`) for multi-theme Tailwind classes.
  - `SessionProvider` from `next-auth/react`.
  - `BillingProvider` (`src/providers/billing-provider.tsx`) exposing subscription, invoices, storage usage, and dialog controls.
  - `DownloadQueueProvider` (`src/providers/download-queue-provider.tsx`) which manages multi-file download progress, pause/cancel, and automatically saves blobs.
- Protected routes wrap children with `PatreonProvider` (`src/providers/user-provider.tsx`) inside `src/app/(protected)/layout.tsx`; this injects membership data and prefetches campaigns via Prisma + Patreon API.

## UI Patterns & Components
- Complex creator-facing tooling lives in `src/components/`, e.g.:
  - `forms` folder for modular React Hook Form sections (item info, image/file uploaders) using Zod schemas for validation.
  - `download-queue.tsx`, `billing-dialog.tsx`, `subscription-dialog.tsx` provide modals backed by the providers above.
  - `library*` components render campaign content for supporters, accepting `PledgeData` plus Prisma-backed item arrays.
- UI primitives (buttons, dialogs, tooltips, etc.) live under `src/components/ui/` and follow shadcn conventions (Radix UI under the hood). Use these instead of re-implementing raw HTML unless you have a strong reason.
- Tailwind utility classes are used extensively; prefer composing class strings with `cn()` when conditional styling is needed.

## External Integrations
- Stripe:
  - REST endpoints in `src/app/api/payments/*` manage checkout sessions, billing portal, plan discovery, and session confirmation.
  - Webhook handler at `src/app/api/webhooks/stripe/route.ts` syncs subscription changes and captures analytics.
- PostHog:
  - Server-side capture via `src/server/posthog.ts`, client identification in `PostHogIdentify`.
- Patreon:
  - OAuth via NextAuth; after login, protected layouts immediately read Patreon APIs to sync campaigns and entitlements.

## Development & Testing Notes
- Jest is configured in `jest.config.ts` (jsdom environment) with `jest.setup.ts`.
- ESLint (`eslint.config.mjs`) and Prettier (`prettier.config.js`) enforce formatting; run `pnpm lint`, `pnpm format:*`, `pnpm test` before shipping changes when possible.
- `.env` (and `.env.example`) define required variables; server-side secrets must be present to avoid runtime failures because `createEnv` enforces schemas.

## Implementation Tips
- Stick to async server components for data-fetching pages; call `validateSession()` early in protected routes to ensure `session.accessToken` is available for Patreon requests.
- Leverage existing helpers (`getPatreonUser`, `fetchAccessibleItems`, `linkFilesToItem`, etc.) instead of duplicating Prisma queries or S3 logic.
- When adding uploads or downloads, reuse the multipart endpoints and `useUpload` hook to stay consistent with chunk size, concurrency, and progress handling.
- Wrap new UI features inside the relevant providers if they need billing, download queue, or Patreon membership context; avoid duplicating context logic.
- Log meaningful events with `logger.info`/`logger.error` and, when relevant, instrument with PostHog to align with existing analytics practices.

# Pledgy

![Web application](https://img.shields.io/badge/Web_application-1f6feb?style=flat-square)
![2025 to 2026](https://img.shields.io/badge/2025–2026-6e7781?style=flat-square)

A web app for Patreon creators to deliver gated files to their supporters. Creators upload content once and choose which tiers can see it. Supporters sign in with Patreon and download what their pledge unlocks.

It started as a private prototype called delivery-manager.

## What it does

- Signs creators and supporters in with Patreon.
- Lets creators build items with images and files, set the month, reward tiers and tags, and keep them as drafts until they publish.
- Uploads large files in 10 MB chunks straight to S3-compatible storage.
- Groups items into collections per campaign.
- Shows supporters a library of what their tier, pledge history and manual grants give them access to.
- Queues downloads on the supporter side with progress, pause and cancel, and can bundle files into a ZIP.
- Gives creators a pledges table and a feedback form.
- Charges creators for subscription plans through Stripe.

## How it was built

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router), React 18, TypeScript |
| Auth | NextAuth v5 beta with the Patreon provider and Prisma adapter |
| Data | PostgreSQL with Prisma |
| Storage | S3-compatible buckets, one for files and one for images |
| Billing | Stripe checkout, billing portal and webhooks |
| Styling | Tailwind CSS 3, Radix UI and shadcn-style components |
| Forms and validation | React Hook Form and Zod, environment variables checked with `@t3-oss/env-nextjs` |
| Analytics and logs | PostHog and Winston |
| Tests | Jest and Testing Library |

The backend lives inside the Next.js app. Mutations are Server Actions, and uploads and downloads go through API routes. Access to an item is decided on the server by combining the supporter's Patreon pledge data (tiers and subscription history) with campaign access the creator granted by hand. A set of helpers builds the database filters for tier entitlement and for loyalty rewards, so the library and the download routes apply the same rules.

```
src/app/            pages and API routes (creator, library, files, payments)
src/actions/        server actions for items and collections
src/lib/            entitlement, Patreon, S3 and Stripe helpers
src/components/     forms, tables, library and download queue
src/providers/      billing, downloads, theme and analytics
src/server/         auth config, database, S3 and logger
prisma/             schema and migrations
```

## Run it locally

Needs Node, pnpm and a PostgreSQL database. `start-database.sh` starts one in Docker.

```bash
pnpm install
cp .env.example .env
pnpm db:push
pnpm dev
```

Then open http://localhost:3000.

The env schema requires these variables: `AUTH_SECRET`, `AUTH_PATREON_ID`, `AUTH_PATREON_SECRET`, `DATABASE_URL`, `S3_BUCKET`, `S3_BUCKET_IMAGES`, `S3_BUCKET_URL`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_API_TOKEN`, `NEXT_PUBLIC_S3_URL`, `NEXT_PUBLIC_S3_URL_IMAGES`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST`.

Other scripts: `pnpm test`, `pnpm check` (lint and typecheck), `pnpm db:studio`.

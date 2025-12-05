# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Pledgy is a Next.js 15 application built with the T3 Stack that integrates with Patreon to help creators manage and distribute content to their patrons. The application uses Patreon OAuth for authentication, stores files in S3, and handles subscription management through Stripe.

## Development Commands

**Start development server:**
```bash
pnpm dev
```

**Build and preview:**
```bash
pnpm build
pnpm preview
```

**Type checking and linting:**
```bash
pnpm typecheck          # Run TypeScript compiler without emitting files
pnpm lint               # Run ESLint
pnpm lint:fix           # Run ESLint with auto-fix
pnpm check              # Run both linting and type checking
```

**Code formatting:**
```bash
pnpm format:check       # Check formatting
pnpm format:write       # Fix formatting
```

**Testing:**
```bash
pnpm test               # Run all tests
pnpm test:watch         # Run tests in watch mode
```

**Database:**
```bash
pnpm db:push            # Push schema changes directly to database (dev)
pnpm db:generate        # Generate migration and apply it
pnpm db:migrate         # Deploy migrations (production)
pnpm db:studio          # Open Prisma Studio GUI
```

## Architecture

### Technology Stack

- **Framework:** Next.js 15 with App Router and React Server Components
- **Authentication:** NextAuth.js v5 (beta) with Patreon OAuth provider
- **Database:** PostgreSQL with Prisma ORM
- **Storage:** AWS S3 (via @aws-sdk packages) for file and image storage
- **Payments:** Stripe for subscription management
- **Styling:** Tailwind CSS with shadcn/ui components
- **Analytics:** PostHog for product analytics
- **Type Safety:** TypeScript with strict mode, Zod for runtime validation

### Core Directory Structure

- **`src/app/`** - Next.js App Router pages and layouts
  - `(auth)/` - Authentication pages (login)
  - `(protected)/` - Protected routes requiring authentication
    - `home/` - User home/library view
    - `creator/` - Creator dashboard and content management
    - `[patreon]/` - Dynamic routes for viewing creator content by Patreon username
  - `api/` - API routes (auth, files, payments, webhooks)

- **`src/server/`** - Server-only code
  - `auth/` - NextAuth configuration and setup
  - `db.ts` - Prisma client instance
  - `logger.ts` - Winston logger configuration
  - `posthog.ts` - PostHog server client
  - `s3.ts` - S3 client configuration
  - `stripe.ts` - Stripe client configuration
  - `campaign-telemetry.ts` - Campaign analytics tracking

- **`src/lib/`** - Shared utilities and business logic
  - `patreon.ts` - Patreon API integration (fetching user data, campaigns, patrons)
  - `items.ts` - Item management logic
  - `files.ts` - File operations and S3 interactions
  - `campaign.ts` - Campaign management
  - `library-collections.ts` - Collection management
  - `loyalties.ts` - Royalty calculations

- **`src/actions/`** - Next.js Server Actions
  - All server actions for mutations (create, edit, delete operations)

- **`src/components/`** - React components
  - Component files for UI elements
  - `ui/` - shadcn/ui components
  - `forms/` - Form components
  - `tables/` - Table components

- **`src/schemas/`** - Zod schemas for validation and TypeScript types
  - `CreateItemSchema.ts`, `CreateCollectionSchema.ts` - Form validation schemas
  - `PatreonResponse.ts`, `UserPatreon.ts` - Patreon API types
  - `Campaign.ts`, `Stripe.ts` - Domain model types

- **`src/hooks/`** - Custom React hooks
- **`src/providers/`** - React context providers
- **`src/types/`** - Additional TypeScript type definitions
- **`prisma/schema.prisma`** - Database schema definition

### Key Architecture Patterns

**Path Aliases:**
Use `@/` to import from `src/`. For example: `import { auth } from "@/server/auth"`

**Authentication Flow:**
1. NextAuth configured with Patreon OAuth provider
2. Session management with Prisma adapter
3. Access tokens stored in JWT for Patreon API calls
4. `auth()` function cached and exported from `src/server/auth/index.ts`
5. Protected routes wrapped in `(protected)` layout which checks authentication

**Data Access Patterns:**
- React Server Components fetch data directly using Prisma
- Server Actions handle mutations
- Patreon API functions are cached using React's `cache()` wrapper
- Database operations centralized in `src/lib/` modules

**File Upload Flow:**
1. Client initiates multipart upload via `/api/files/upload/sign`
2. Parts uploaded to S3 via signed URLs (`/api/files/upload/part`)
3. Upload completed via `/api/files/upload/complete`
4. File metadata stored in database `File` model

**Environment Variables:**
Managed through `@t3-oss/env-nextjs` with Zod schemas in `src/env.js`. Variables are type-safe and validated at build time.

**Database Models:**
- `User` - Links to Patreon account, stores Stripe subscription data
- `Campaign` - Patreon campaigns (creators)
- `Item` - Content items with status (draft/published), dates, tiers, tags
- `Collection` - Groups of items within a campaign
- `File` - S3-stored files linked to items
- `Storage` - Tracks user storage usage
- `Feedback`, `Notification` - User feedback and notifications

**Subscription Model:**
Users subscribe via Stripe to unlock features (storage limits, multiple campaigns). Status tracked on `User.subscriptionStatus`.

## Important Notes

- **React Strict Mode is disabled** (`reactStrictMode: false` in next.config.js)
- **Server Actions body size limit** is set to 1000mb for large file operations
- Uses **pnpm** as package manager (version 9.11.0)
- **PostHog** analytics configured with proxy rewrites for tracking
- **Tests** use Jest with React Testing Library and jsdom environment
- **S3** has separate buckets for files and images

# Import Export Platform

TypeScript monorepo for an import/export customer mobile app, NestJS API, and shared packages.

## Stack

- NestJS 11 and tRPC 11
- Expo SDK 54 / React Native
- PostgreSQL 17
- Drizzle ORM
- Better Auth 1.6.20
- pnpm workspaces and Turborepo

## Workspace

```text
apps/backend       NestJS API and Better Auth server
apps/mobile        Expo customer application
packages/api       Shared tRPC router and types
packages/db        Drizzle schema, migrations, and database factory
packages/types     General shared TypeScript types
```

## Prerequisites

- Node.js 22
- pnpm 10
- Docker with Compose
- Android Studio or Xcode for native development

## Initial setup

```bash
pnpm install
cp .env.example .env
pnpm db:up
pnpm db:migrate
pnpm build
```

Replace `BETTER_AUTH_SECRET` in `.env` with a random secret of at least 32 characters before starting the backend. Production secrets must not be committed.

Start the backend:

```bash
pnpm --filter ie_backend start:dev
```

For the mobile app, create `apps/mobile/.env` from its example:

```bash
cp apps/mobile/.env.example apps/mobile/.env
pnpm --filter mobile start
```

`EXPO_PUBLIC_API_URL` must be reachable from the device. Use the development computer's LAN IP for a physical phone or Android emulator. `localhost` only works when the API and client resolve it to the same machine.

## Authentication

Better Auth is mounted at `/api/auth/*` and owns email/password credentials and database-backed sessions. The Expo client stores Better Auth cookies in SecureStore and forwards them to `/trpc`.

Public sign-up always creates the `customer` role. Clients must never be trusted to choose `staff` or `admin`.

Available roles:

- `customer`: mobile customers
- `staff`: operational users
- `admin`: user, role, ban, and session administration

Email verification, password recovery, social login, OTP, passkeys, and MFA are intentionally not enabled yet.

## Creating the first admin

Set all three values in `.env`:

```dotenv
SEED_ADMIN_NAME=Platform Admin
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=replace-with-a-strong-password
```

Then run:

```bash
pnpm auth:seed-admin
```

The command is idempotent by normalized email and never has default credentials.

## Database workflow

```bash
pnpm db:up          # Start development PostgreSQL
pnpm db:down        # Stop Compose services
pnpm db:generate    # Generate SQL after a Drizzle schema change
pnpm db:migrate     # Apply committed migrations
pnpm db:studio      # Open Drizzle Studio
pnpm auth:schema    # Regenerate Better Auth's Drizzle schema
```

When Better Auth configuration or plugins change:

1. Run `pnpm auth:schema`.
2. Review the generated schema under `packages/db/src/schema`.
3. Run `pnpm db:generate`.
4. Review and commit the generated SQL migration.
5. Run `pnpm db:migrate`.

Never use schema push as a production migration strategy.

## Tests and checks

```bash
pnpm type-check
pnpm build
pnpm --filter ie_backend test
pnpm test:e2e
```

`pnpm test:e2e` starts the isolated PostgreSQL service on port `5433`, waits for it to become healthy, applies migrations, and runs the Better Auth/tRPC integration suite.

Stop the test database with:

```bash
pnpm db:test:down
```

## Environment variables

Backend:

- `DATABASE_URL`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_TRUSTED_ORIGINS`, comma-separated
- `PORT`

Mobile:

- `EXPO_PUBLIC_API_URL`

Development may use Expo `exp://` trusted-origin patterns when needed. Wildcard trusted origins are rejected when `NODE_ENV=production`; production must list exact application and API origins.

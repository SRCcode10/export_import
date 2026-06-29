# Review Issues

Generated before splitting the current working tree into feature commits.

## Checks run

- `pnpm type-check` passed.
- `pnpm --filter ie_backend test` passed.
- `pnpm lint` passed with one warning in `apps/mobile/app/(tabs)/index.tsx`.
- `pnpm test:e2e` failed.

## Backend auth and database

### High: e2e tests are rate-limited by shared in-memory auth state

- Files: `apps/backend/src/auth/auth.ts:32`, `apps/backend/test/auth.e2e-spec.ts:37`
- `pnpm test:e2e` fails after the second test with `429 Too Many Requests` on later sign-up calls.
- The tests delete the `rate_limit` table between tests, but the auth config uses in-memory rate limiting whenever `NODE_ENV !== 'production'`, including `test`. That state is not reset by database cleanup, so the suite is order-dependent and currently red.

### Medium: test database helper ignores `TEST_DATABASE_URL`

- Files: `package.json:19`, `apps/backend/test/setup-env.ts:2`, `.env.example:2`
- `.env.example` defines `TEST_DATABASE_URL`, but the e2e script hardcodes `DATABASE_URL=postgresql://postgres:postgres@localhost:5433/import_export_test` and the setup file also defaults `DATABASE_URL` directly.
- Changing `TEST_DATABASE_URL` will not affect e2e tests, which makes the environment contract misleading.

### Low: example auth secret is copy-pasteable

- File: `.env.example:3`
- The example contains a valid-looking Better Auth secret. The README says to replace it, but it is safer to use a clearly fake placeholder and document the length requirement.

## Mobile authentication

### Medium: local sign-out writes JSON strings instead of deleting SecureStore entries

- File: `apps/mobile/utils/auth-session.tsx:20`
- `clearLocalSession` writes `'{}'` into `import-export_cookie` and `import-export_session_data`.
- If Better Auth expects absent keys or a specific serialized shape, this can leave malformed local state behind. Deleting the keys is safer and clearer.

### Medium: auth redirects render protected routes for one frame

- File: `apps/mobile/app/_layout.tsx:17`
- Redirects happen in `useEffect`, after the navigator renders both `(auth)` and `(tabs)`.
- An unauthenticated launch can briefly render protected screens before the replacement navigation runs.

## Mobile marketplace and shipments UI

### Medium: home search field does not filter or query anything

- File: `apps/mobile/app/(tabs)/index.tsx:68`
- `searchQuery` is updated by the input, but product rendering ignores it. Users can type into the search box with no visible effect.

### Medium: multiple visible actions are placeholders

- Files: `apps/mobile/app/(tabs)/index.tsx:112`, `apps/mobile/app/(tabs)/index.tsx:133`, `apps/mobile/app/(tabs)/index.tsx:158`, `apps/mobile/app/(tabs)/index.tsx:189`, `apps/mobile/app/(tabs)/index.tsx:216`, `apps/mobile/app/(tabs)/explore.tsx:109`, `apps/mobile/app/(tabs)/explore.tsx:239`
- Notification, filter, see-all, quote, add shipment, documents, and contact-agent controls are pressable but have no behavior.
- That is acceptable for a mock, but they should be disabled, hidden, or wired before this is presented as functional app UI.

### Low: lint warning for unused screen width

- File: `apps/mobile/app/(tabs)/index.tsx:22`
- `Dimensions.get('window')` assigns `width`, but the value is not used.

### Low: shipment mock data includes stale dates and an empty Delivered filter

- File: `apps/mobile/app/(tabs)/explore.tsx:30`
- On June 30, 2026, the first two shipment ETAs shown as `June 28, 2026` and `June 22, 2026` are already past, but still appear in non-delivered states.
- The `Delivered` filter can never show data because no mock shipment has `status: 'Delivered'`, and the screen has no empty state.

### Low: product image URLs are unused

- File: `apps/mobile/app/(tabs)/index.tsx:41`
- Product records include `imageUrl`, but the cards render a generic icon placeholder. This makes the listing feel incomplete and leaves remote image behavior untested.

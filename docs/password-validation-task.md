# Task: Add Strong Password Validation

This guide is for the teammate implementing the work and for any AI assistant used as a tutor. The goal is for the teammate to write the code by hand. An assistant may explain concepts, point to files, review errors, or suggest small snippets, but it should not generate the whole implementation.

## Goal

Improve password validation during customer registration.

You need to add validation in two places:

1. Frontend validation in the Expo mobile register screen using Zod.
2. Backend validation so invalid passwords are rejected even if someone bypasses the app UI.

The UI must show clear password error messages to the user before submitting.

## Start From The Right Branch

Start from the branch that contains the current auth/login work. Do not start from an old branch that does not have Better Auth, `packages/db`, or the mobile auth screens.

```bash
git fetch
git checkout <base-branch-with-auth-work>
git pull
git checkout -b feature/password-validation
```

Use a branch name like `feature/password-validation`.

## Local Setup

Install dependencies:

```bash
pnpm install
```

Create environment files:

```bash
cp .env.example .env
cp apps/mobile/.env.example apps/mobile/.env
```

Start and migrate the database:

```bash
pnpm db:up
pnpm db:migrate
```

Start the backend:

```bash
pnpm --filter ie_backend start:dev
```

Start the mobile app in another terminal:

```bash
pnpm --filter mobile start
```

For a real phone, update `apps/mobile/.env` so `EXPO_PUBLIC_API_URL` points to your computer's LAN IP, for example `http://192.168.1.100:3000`. `localhost` usually only works when the app and backend are running on the same machine/emulator setup.

## How The App Currently Works

The backend is a NestJS app in `apps/backend`.

Authentication is handled by Better Auth:

- Backend auth config: `apps/backend/src/auth/auth.ts`
- Better Auth HTTP mount: `apps/backend/src/configure-http.ts`
- Auth routes are under `/api/auth/*`, for example `/api/auth/sign-up/email`

The mobile app is an Expo app in `apps/mobile`.

Registration currently happens here:

- Register screen: `apps/mobile/app/(auth)/register.tsx`
- Better Auth mobile client: `apps/mobile/utils/auth-client.ts`

The register screen calls:

```ts
authClient.signUp.email({
  name,
  email,
  password,
});
```

That is a direct Better Auth HTTP call to the backend. It is not currently a tRPC mutation.

tRPC is used for the app API after authentication:

- Shared router and types: `packages/api/src/router.ts`
- Backend tRPC controller: `apps/backend/src/trpc/trpc.controller.ts`
- Backend session context: `apps/backend/src/trpc/trpc.context.ts`
- Mobile tRPC client: `apps/mobile/utils/trpc.tsx`

Example: after login/register, the home screen calls `trpc.user.me.useQuery()`. The mobile tRPC client forwards the Better Auth cookie, and the backend tRPC context reads the session from Better Auth.

Important distinction:

- Sign up/sign in: Better Auth HTTP endpoints.
- Authenticated app data: tRPC.

## Password Rules To Implement

Use this rule set unless the project lead asks for different rules:

- 12 to 128 characters.
- At least one lowercase letter.
- At least one uppercase letter.
- At least one number.
- At least one symbol, such as `!@#$%^&*`.
- No spaces.

Show user-friendly messages, for example:

- `Password must be at least 12 characters.`
- `Password must include an uppercase letter.`
- `Password must include a number.`
- `Password cannot contain spaces.`

## Recommended File Changes

### 1. Add a shared Zod password schema

Create a shared validation file in the API package, for example:

```text
packages/api/src/password-validation.ts
```

Put the Zod password schema there. Export it from:

```text
packages/api/src/index.ts
```

Why shared?

- The frontend can use the same rules before submitting.
- The backend can use the same rules before accepting sign-up.
- You avoid copying password rules into two places and accidentally making them different.

The API package already uses Zod. If the mobile app cannot import the schema cleanly at runtime, ask for help and check whether `zod` must also be added as a direct mobile dependency.

### 2. Use Zod in the mobile register screen

Edit:

```text
apps/mobile/app/(auth)/register.tsx
```

Current behavior:

- It only checks password length with `password.length < 12 || password.length > 128`.
- It stores one string in `error`.
- It shows one error box above the Register button.

New behavior:

- Use the shared Zod schema with `safeParse(password)` before calling `authClient.signUp.email`.
- If validation fails, do not submit to the backend.
- Show the Zod issue messages in the UI.
- Keep the existing backend error handling for errors returned by `authClient.signUp.email`.

Suggested state shape:

```ts
const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
```

When the password changes, clear old password errors or revalidate. Keep the UI simple at first.

UI requirement:

- Display password validation messages below the password input or in the existing red error box.
- Multiple messages are okay.
- The user should understand exactly what to fix.

### 3. Add backend validation before accepting sign-up

Backend validation is required because frontend validation can be bypassed.

The relevant files are:

```text
apps/backend/src/configure-http.ts
apps/backend/src/auth/auth.ts
```

Better Auth already enforces min/max length in `auth.ts`, but the new uppercase/lowercase/number/symbol/no-space rules need to be enforced server-side too.

Recommended approach:

- Use the same shared Zod schema from `@importexport/api`.
- Validate only the sign-up request body for `/api/auth/sign-up/email`.
- If invalid, return HTTP `400` with a clear JSON error message.
- If valid, let Better Auth continue handling the request.

Be careful: Better Auth owns the `/api/auth/*` routes. If you add Express JSON parsing before Better Auth and sign-up breaks, do not guess. Ask for help, inspect the Better Auth handler behavior, and move the validation to a Better Auth-compatible hook or wrapper.

Manual backend bypass test:

```bash
curl -i \
  -X POST http://localhost:3000/api/auth/sign-up/email \
  -H 'Content-Type: application/json' \
  -H 'Origin: mobile://' \
  -d '{"name":"Weak User","email":"weak-user@example.com","password":"weakpassword"}'
```

Expected result:

- Backend rejects the request.
- The response status is `400`.
- The response explains what is wrong with the password.

Then try a valid password:

```bash
curl -i \
  -X POST http://localhost:3000/api/auth/sign-up/email \
  -H 'Content-Type: application/json' \
  -H 'Origin: mobile://' \
  -d '{"name":"Strong User","email":"strong-user@example.com","password":"Correct-Horse-99!"}'
```

Expected result:

- Backend accepts the request unless the email already exists.

## Manual Frontend Test Plan

Run the backend and mobile app.

On the register screen, try these passwords:

```text
short
alllowercasepassword
ALLUPPERCASEPASSWORD
NoNumberPassword!
NoSymbolPassword1
Has Space Password1!
Correct-Horse-99!
```

Expected behavior:

- Invalid passwords show useful UI errors and do not submit.
- The valid password submits.
- If the backend returns an error, the UI still shows it.
- Existing login still works.
- After register/login, the home screen still loads the logged-in user.

## Checks To Run Before PR

Automated tests are not currently kept in the repo. Run these checks:

```bash
pnpm type-check
pnpm lint
pnpm build
```

`pnpm lint` may still show an existing warning about unused `width` in the mobile home screen. Do not fix unrelated warnings in this branch unless asked.

## Commit And PR

Check your diff:

```bash
git status
git diff
```

Commit your work:

```bash
git add <files-you-changed>
git commit -m "feat: add password validation"
```

Push your branch:

```bash
git push -u origin feature/password-validation
```

Open a pull request into the base branch that contains the auth work.

In the PR description, include:

- What password rules were added.
- Which files were changed.
- The manual test cases you tried.
- Results of `pnpm type-check`, `pnpm lint`, and `pnpm build`.

## How To Use An AI Assistant For This Task

Good uses:

- Ask it to explain a file.
- Ask it what a TypeScript or Zod error means.
- Ask it to review a small function you already wrote.
- Ask it why frontend validation is not enough.
- Ask it to explain how tRPC and Better Auth fit together.

Avoid:

- Asking it to implement the whole task.
- Copy-pasting a full generated solution without understanding it.
- Letting it change unrelated files.
- Letting it remove existing auth/session behavior.

Useful prompt:

```text
I am learning this codebase and need to implement password validation myself.
Please explain what this file does and guide me step by step.
Do not write the complete implementation for me.
Ask me questions and help me understand Zod, Better Auth, and tRPC as I go.
```

## Definition Of Done

This task is done when:

- Frontend registration uses Zod password validation.
- Password errors are visible in the register UI.
- Backend rejects invalid sign-up passwords.
- Frontend and backend use the same password rules.
- Existing sign-up, login, logout, and `trpc.user.me` still work manually.
- A feature branch is pushed.
- A PR is opened with manual test notes.

import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { expo } from '@better-auth/expo';
import { betterAuth } from 'better-auth';
import { admin } from 'better-auth/plugins';
import type { AccessControl } from 'better-auth/plugins/access';
import { database } from '../database/database.js';
import { getEnvironment } from '../config/env.js';
import { authAccessControl, authRoles } from './permissions.js';

const environment = getEnvironment();

export const auth = betterAuth({
  appName: 'Import Export',
  baseURL: environment.BETTER_AUTH_URL,
  basePath: '/api/auth',
  secret: environment.BETTER_AUTH_SECRET,
  database: drizzleAdapter(database.db, {
    provider: 'pg',
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    autoSignIn: true,
    // Lower cost in dev for faster sign-up/sign-in (production keeps default 10)
    ...(environment.NODE_ENV !== 'production' && { bcryptCost: 8 }),
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    // Use memory in dev to avoid an extra DB round-trip on every auth request.
    // Switch to 'database' in production so limits survive restarts.
    storage: environment.NODE_ENV === 'production' ? 'database' : 'memory',
    window: 60,
    max: 100,
    customRules: {
      '/sign-in/email': { window: 60, max: 5 },
      '/sign-up/email': { window: 60, max: 5 },
    },
  },
  trustedOrigins: environment.trustedOrigins,
  advanced: {
    useSecureCookies: environment.NODE_ENV === 'production',
  },
  plugins: [
    expo(),
    admin({
      ac: authAccessControl as unknown as AccessControl,
      roles: authRoles,
      defaultRole: 'customer',
      adminRoles: ['admin'],
      bannedUserMessage:
        'This account is disabled. Contact support if you believe this is an error.',
    }),
  ],
});

export type Auth = typeof auth;
export type AuthSession = typeof auth.$Infer.Session;

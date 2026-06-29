import { resolve } from 'node:path';
import { config } from 'dotenv';
import { z } from 'zod';

config({
  path: [resolve(process.cwd(), '.env'), resolve(process.cwd(), '../../.env')],
  quiet: true,
});

const environmentSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  BETTER_AUTH_TRUSTED_ORIGINS: z.string().min(1),
  PORT: z.coerce.number().int().positive().max(65535).default(3000),
});

export type Environment = z.infer<typeof environmentSchema> & {
  trustedOrigins: string[];
};

let cachedEnvironment: Environment | undefined;

export function getEnvironment(): Environment {
  if (cachedEnvironment) {
    return cachedEnvironment;
  }

  const parsed = environmentSchema.parse(process.env);
  const trustedOrigins = parsed.BETTER_AUTH_TRUSTED_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (
    parsed.NODE_ENV === 'production' &&
    trustedOrigins.some((origin) => origin.includes('*'))
  ) {
    throw new Error(
      'Wildcard Better Auth trusted origins are forbidden in production.',
    );
  }

  cachedEnvironment = { ...parsed, trustedOrigins };
  return cachedEnvironment;
}

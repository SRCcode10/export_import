import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { user } from '@importexport/db/schema';
import { auth } from './auth.js';
import { database } from '../database/database.js';

const name = process.env.SEED_ADMIN_NAME?.trim();
const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD;

if (!name || !email || !password) {
  throw new Error(
    'SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, and SEED_ADMIN_PASSWORD are all required.',
  );
}

if (password.length < 12 || password.length > 128) {
  throw new Error(
    'SEED_ADMIN_PASSWORD must contain between 12 and 128 characters.',
  );
}

try {
  const existingUser = await database.db.query.user.findFirst({
    where: eq(user.email, email),
  });

  if (!existingUser) {
    const result = await auth.api.signUpEmail({
      body: { name, email, password },
    });

    if (!result.user) {
      throw new Error('Better Auth did not return the created user.');
    }
  }

  await database.db
    .update(user)
    .set({ role: 'admin' })
    .where(eq(user.email, email));
  console.info(`Admin account is ready for ${email}.`);
} finally {
  await database.client.end();
}

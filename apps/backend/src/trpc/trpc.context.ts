import type { IncomingHttpHeaders } from 'node:http';
import { fromNodeHeaders } from 'better-auth/node';
import { USER_ROLES } from '@importexport/api';
import type { TrpcContext, UserRole } from '@importexport/api';
import { auth } from '../auth/auth.js';

function normalizeRole(role: string | null | undefined): UserRole {
  return USER_ROLES.includes(role as UserRole)
    ? (role as UserRole)
    : 'customer';
}

export async function createTrpcContext(
  headers: IncomingHttpHeaders,
): Promise<TrpcContext> {
  const result = await auth.api.getSession({
    headers: fromNodeHeaders(headers),
  });

  if (!result) {
    return { session: null, user: null };
  }

  return {
    session: {
      id: result.session.id,
      userId: result.session.userId,
      expiresAt: result.session.expiresAt,
    },
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      role: normalizeRole(result.user.role),
      banned: result.user.banned ?? false,
      createdAt: result.user.createdAt,
    },
  };
}

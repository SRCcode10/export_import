import { adminAc, defaultAc, userAc } from 'better-auth/plugins/admin/access';

export const authAccessControl = defaultAc;

export const authRoles = {
  customer: userAc,
  staff: userAc,
  admin: adminAc,
} as const;

export type UserRole = keyof typeof authRoles;

export const userRoles = [
  'customer',
  'staff',
  'admin',
] as const satisfies readonly UserRole[];

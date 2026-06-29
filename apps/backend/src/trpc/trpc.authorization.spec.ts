import { TRPCError } from '@trpc/server';
import {
  adminProcedure,
  customerProcedure,
  router,
  staffProcedure,
  type TrpcContext,
  type UserRole,
} from '@importexport/api';

const authorizationRouter = router({
  customer: customerProcedure.query(() => 'customer'),
  staff: staffProcedure.query(() => 'staff'),
  admin: adminProcedure.query(() => 'admin'),
});

function context(role: UserRole, banned = false): TrpcContext {
  return {
    session: {
      id: 'session-id',
      userId: 'user-id',
      expiresAt: new Date(Date.now() + 60_000),
    },
    user: {
      id: 'user-id',
      name: 'Test User',
      email: 'test@example.com',
      role,
      banned,
      createdAt: new Date(),
    },
  };
}

describe('tRPC authorization procedures', () => {
  it('rejects anonymous and banned users', async () => {
    await expect(
      authorizationRouter
        .createCaller({ session: null, user: null })
        .customer(),
    ).rejects.toMatchObject<Partial<TRPCError>>({ code: 'UNAUTHORIZED' });
    await expect(
      authorizationRouter.createCaller(context('customer', true)).customer(),
    ).rejects.toMatchObject<Partial<TRPCError>>({ code: 'UNAUTHORIZED' });
  });

  it('allows only the intended customer role', async () => {
    await expect(
      authorizationRouter.createCaller(context('customer')).customer(),
    ).resolves.toBe('customer');
    await expect(
      authorizationRouter.createCaller(context('staff')).customer(),
    ).rejects.toMatchObject<Partial<TRPCError>>({ code: 'FORBIDDEN' });
  });

  it('allows staff procedures for staff and admins', async () => {
    await expect(
      authorizationRouter.createCaller(context('staff')).staff(),
    ).resolves.toBe('staff');
    await expect(
      authorizationRouter.createCaller(context('admin')).staff(),
    ).resolves.toBe('staff');
    await expect(
      authorizationRouter.createCaller(context('customer')).staff(),
    ).rejects.toMatchObject<Partial<TRPCError>>({ code: 'FORBIDDEN' });
  });

  it('allows admin procedures only for admins', async () => {
    await expect(
      authorizationRouter.createCaller(context('admin')).admin(),
    ).resolves.toBe('admin');
    await expect(
      authorizationRouter.createCaller(context('staff')).admin(),
    ).rejects.toMatchObject<Partial<TRPCError>>({ code: 'FORBIDDEN' });
  });
});

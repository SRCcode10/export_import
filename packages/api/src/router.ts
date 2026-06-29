import { TRPCError, initTRPC } from "@trpc/server";

export const USER_ROLES = ["customer", "staff", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  banned: boolean;
  createdAt: Date;
}

export interface AuthenticatedSession {
  id: string;
  userId: string;
  expiresAt: Date;
}

export interface TrpcContext {
  session: AuthenticatedSession | null;
  user: AuthenticatedUser | null;
}

const t = initTRPC.context<TrpcContext>().create();

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(({ ctx, next }) => {
  if (!ctx.session || !ctx.user || ctx.user.banned) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  return next({
    ctx: {
      session: ctx.session,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

function procedureForRoles(allowedRoles: readonly UserRole[]) {
  return protectedProcedure.use(({ ctx, next }) => {
    if (!allowedRoles.includes(ctx.user.role)) {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return next({ ctx });
  });
}

export const customerProcedure = procedureForRoles(["customer"]);
export const staffProcedure = procedureForRoles(["staff", "admin"]);
export const adminProcedure = procedureForRoles(["admin"]);

export const appRouter = router({
  user: router({
    me: protectedProcedure.query(({ ctx }) => ({
      id: ctx.user.id,
      name: ctx.user.name,
      email: ctx.user.email,
      role: ctx.user.role,
      banned: ctx.user.banned,
      createdAt: ctx.user.createdAt.toISOString(),
    })),
  }),
  health: router({
    check: publicProcedure.query(() => ({
      status: "ok" as const,
      timestamp: new Date().toISOString(),
    })),
  }),
});

export type AppRouter = typeof appRouter;

export type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";

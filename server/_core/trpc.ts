import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import type { Context } from "./context";

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

// 如需认证，可在此添加 protectedProcedure
// const requireUser = t.middleware(async opts => {
//   const { ctx, next } = opts;
//   if (!ctx.user) {
//     throw new TRPCError({ code: "UNAUTHORI;
//   }
//   return next({ ctx: { ...ctx, user: ctx.user } });
// });
// export const protectedProcedure = t.procedure.use(requireUser);

import { getAuth } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";
import { prisma } from "./prisma.js";

// Mirror of the Prisma Role enum — will match generated types after `prisma generate`
export type Role = "ENGINEER" | "MANAGER" | "PARTNER";

/** Retrieve the DB user record for the currently authenticated Clerk user. */
export async function getDBUser(req: Request) {
  const { userId } = getAuth(req);
  if (!userId) return null;
  return prisma.user.findUnique({
    where: { clerkId: userId },
    include: { mission: true },
  });
}

/** Middleware: require the caller to own a specific role (or higher-privilege via array). */
export function requireRole(...roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await getDBUser(req);
      if (!user) {
        res.status(401).json({ message: "Unauthenticated" });
        return;
      }
      if (!roles.includes(user.role)) {
        res.status(403).json({ message: "Forbidden: insufficient role" });
        return;
      }
      // Attach user to request for downstream handlers
      (req as Request & { dbUser: typeof user }).dbUser = user;
      next();
    } catch (err) {
      next(err);
    }
  };
}

/** Middleware: require any authenticated DB user (any role). */
export function requireAuth() {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await getDBUser(req);
      if (!user) {
        res
          .status(401)
          .json({ message: "Unauthenticated — run /api/auth/sync first" });
        return;
      }
      (req as Request & { dbUser: typeof user }).dbUser = user;
      next();
    } catch (err) {
      next(err);
    }
  };
}

// Augment Express Request type so downstream handlers get intellisense
declare global {
  namespace Express {
    interface Request {
      dbUser?: Awaited<ReturnType<typeof getDBUser>>;
    }
  }
}

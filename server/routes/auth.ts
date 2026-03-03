import { Router } from "express";
import { getAuth } from "@clerk/express";
import { clerkClient } from "@clerk/express";
import { prisma } from "../lib/prisma.js";

const router = Router();

/**
 * POST /api/auth/sync
 * Called by the frontend after Clerk login to create/update the user record in DB.
 * The Clerk JWT must be attached (handled by clerkMiddleware earlier in the chain).
 */
router.post("/sync", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ message: "Not authenticated" });
      return;
    }

    // Fetch Clerk user details
    const clerkUser = await clerkClient.users.getUser(userId);
    const email =
      clerkUser.emailAddresses.find(
        (e) => e.id === clerkUser.primaryEmailAddressId,
      )?.emailAddress ?? "";
    const name =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
      email.split("@")[0];

    // Upsert the user record.
    // - On create: verified=false — the user must wait for manager approval.
    // - On update: do NOT touch 'verified' so managers cannot accidentally revoke access.
    const user = await prisma.user.upsert({
      where: { clerkId: userId },
      update: { name, email },
      create: { clerkId: userId, name, email, verified: false },
      include: { mission: true },
    });

    res.json(user);
  } catch (err) {
    console.error("[auth/sync]", err);
    const message =
      err instanceof Error ? err.message : "Internal server error";
    res.status(500).json({ message });
  }
});

export default router;

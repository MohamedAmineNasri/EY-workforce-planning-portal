import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../lib/auth.js";

const router = Router();

/** GET /api/users/me — current user's profile */
router.get("/me", requireAuth(), async (req, res) => {
  res.json(req.dbUser);
});

/** GET /api/users — all users (Manager/Partner only) */
router.get("/", requireRole("MANAGER", "PARTNER"), async (_req, res) => {
  const users = await prisma.user.findMany({
    include: { mission: true },
    orderBy: { name: "asc" },
  });
  res.json(users);
});

/** PATCH /api/users/me — update own name and/or mission (any auth user) */
router.patch("/me", requireAuth(), async (req, res) => {
  const { name, missionId } = req.body as {
    name?: string;
    missionId?: string | null;
  };
  const user = req.dbUser!;
  try {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(name?.trim() ? { name: name.trim() } : {}),
        ...(missionId !== undefined ? { missionId } : {}),
      },
      include: { mission: true },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ message: "Failed to update profile" });
  }
});

/** PATCH /api/users/:id — update role, mission, or verified status (Manager only) */
router.patch("/:id", requireRole("MANAGER"), async (req, res) => {
  const { id } = req.params;
  const { role, missionId, verified } = req.body as {
    role?: string;
    missionId?: string | null;
    verified?: boolean;
  };

  try {
    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(role ? { role: role as "ENGINEER" | "MANAGER" | "PARTNER" } : {}),
        ...(missionId !== undefined ? { missionId } : {}),
        ...(verified !== undefined ? { verified } : {}),
      },
      include: { mission: true },
    });
    res.json(updated);
  } catch {
    res.status(404).json({ message: "User not found" });
  }
});

export default router;

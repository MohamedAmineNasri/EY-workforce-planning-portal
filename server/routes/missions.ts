import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../lib/auth.js";

const router = Router();

/** GET /api/missions — all missions (any authenticated user) */
router.get("/", requireAuth(), async (_req, res) => {
  const missions = await prisma.mission.findMany({ orderBy: { name: "asc" } });
  res.json(missions);
});

/** POST /api/missions — create a mission (Manager only) */
router.post("/", requireRole("MANAGER"), async (req, res) => {
  const { name } = req.body as { name: string };
  if (!name?.trim()) {
    res.status(400).json({ message: "name is required" });
    return;
  }
  const mission = await prisma.mission.create({ data: { name: name.trim() } });
  res.status(201).json(mission);
});

/** PATCH /api/missions/:id — rename a mission (Manager only) */
router.patch("/:id", requireRole("MANAGER"), async (req, res) => {
  const { name } = req.body as { name: string };
  try {
    const mission = await prisma.mission.update({
      where: { id: req.params.id },
      data: { name: name.trim() },
    });
    res.json(mission);
  } catch {
    res.status(404).json({ message: "Mission not found" });
  }
});

/** DELETE /api/missions/:id — delete a mission and unassign users (Manager only) */
router.delete("/:id", requireRole("MANAGER"), async (req, res) => {
  try {
    await prisma.user.updateMany({
      where: { missionId: req.params.id },
      data: { missionId: null },
    });
    await prisma.mission.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch {
    res.status(404).json({ message: "Mission not found" });
  }
});

export default router;

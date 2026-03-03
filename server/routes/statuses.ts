import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../lib/auth.js";

const router = Router();

/** GET /api/statuses — active statuses (pass ?all=true to get all incl. inactive, Manager only) */
router.get("/", requireAuth(), async (req, res) => {
  const showAll = req.query.all === "true" && req.dbUser?.role === "MANAGER";
  const statuses = await prisma.status.findMany({
    where: showAll ? {} : { isActive: true },
    orderBy: [{ isSystem: "desc" }, { name: "asc" }],
  });
  res.json(statuses);
});

/** POST /api/statuses — create a custom status (Manager only) */
router.post("/", requireRole("MANAGER"), async (req, res) => {
  const { name, color } = req.body as { name: string; color: string };
  if (!name || !color) {
    res.status(400).json({ message: "name and color are required" });
    return;
  }
  const status = await prisma.status.create({
    data: { name, color, isSystem: false },
  });
  res.status(201).json(status);
});

/** PATCH /api/statuses/:id — edit a status (Manager only, custom only) */
router.patch("/:id", requireRole("MANAGER"), async (req, res) => {
  const { name, color, isActive } = req.body as {
    name?: string;
    color?: string;
    isActive?: boolean;
  };
  try {
    const status = await prisma.status.findUniqueOrThrow({
      where: { id: req.params.id },
    });
    if (status.isSystem && (name || color)) {
      res
        .status(403)
        .json({ message: "Cannot rename or recolor system statuses" });
      return;
    }
    const updated = await prisma.status.update({
      where: { id: req.params.id },
      data: {
        ...(name ? { name } : {}),
        ...(color ? { color } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
    });
    res.json(updated);
  } catch {
    res.status(404).json({ message: "Status not found" });
  }
});

/** DELETE /api/statuses/:id — soft-delete a custom status (Manager only) */
router.delete("/:id", requireRole("MANAGER"), async (req, res) => {
  try {
    const status = await prisma.status.findUniqueOrThrow({
      where: { id: req.params.id },
    });
    if (status.isSystem) {
      res.status(403).json({ message: "Cannot delete system statuses" });
      return;
    }
    await prisma.status.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    res.status(204).send();
  } catch {
    res.status(404).json({ message: "Status not found" });
  }
});

export default router;

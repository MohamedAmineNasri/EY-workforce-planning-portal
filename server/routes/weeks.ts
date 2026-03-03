import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../lib/auth.js";

const router = Router();

/** GET /api/weeks/lock?weekNum=X&weekYear=Y — check if a week is locked */
router.get("/lock", requireAuth(), async (req, res) => {
  const weekNum = parseInt(req.query.weekNum as string);
  const weekYear = parseInt(req.query.weekYear as string);

  if (isNaN(weekNum) || isNaN(weekYear)) {
    res.status(400).json({ message: "weekNum and weekYear are required" });
    return;
  }

  const lock = await prisma.weekLock.findUnique({
    where: { weekNum_weekYear: { weekNum, weekYear } },
  });

  res.json({ weekNum, weekYear, locked: lock?.locked ?? false });
});

/** POST /api/weeks/lock — lock or unlock a week (Manager only) */
router.post("/lock", requireRole("MANAGER"), async (req, res) => {
  const { weekNum, weekYear, locked } = req.body as {
    weekNum: number;
    weekYear: number;
    locked: boolean;
  };

  if (weekNum == null || weekYear == null || locked == null) {
    res
      .status(400)
      .json({ message: "weekNum, weekYear, and locked are required" });
    return;
  }

  const weekLock = await prisma.weekLock.upsert({
    where: { weekNum_weekYear: { weekNum, weekYear } },
    update: { locked },
    create: { weekNum, weekYear, locked },
  });

  res.json(weekLock);
});

export default router;

import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../lib/auth.js";

const router = Router();

/**
 * GET /api/planning?weekNum=X&weekYear=Y
 * - Manager/Partner: returns planning for ALL users
 * - Engineer: returns own planning only
 */
router.get("/", requireAuth(), async (req, res) => {
  const weekNum = parseInt(req.query.weekNum as string);
  const weekYear = parseInt(req.query.weekYear as string);

  if (isNaN(weekNum) || isNaN(weekYear)) {
    res
      .status(400)
      .json({ message: "weekNum and weekYear query params are required" });
    return;
  }

  const user = req.dbUser!;
  const where =
    user.role === "ENGINEER"
      ? { weekNum, weekYear, userId: user.id }
      : { weekNum, weekYear };

  const plannings = await prisma.planning.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          mission: true,
        },
      },
      status: true,
    },
    orderBy: [{ date: "asc" }],
  });

  res.json(plannings);
});

/**
 * POST /api/planning
 * Submit or update a status for a given date.
 * Body: { date: ISO string, statusId: string }
 */
router.post("/", requireAuth(), async (req, res) => {
  const user = req.dbUser!;
  const { date: dateStr, statusId } = req.body as {
    date: string;
    statusId: string;
  };

  if (!dateStr || !statusId) {
    res.status(400).json({ message: "date and statusId are required" });
    return;
  }

  const date = new Date(dateStr);
  const weekNum = getISOWeekNumber(date);
  const weekYear = getISOWeekYear(date);

  // Check week lock
  const lock = await prisma.weekLock.findUnique({
    where: { weekNum_weekYear: { weekNum, weekYear } },
  });
  if (lock?.locked && user.role === "ENGINEER") {
    res
      .status(403)
      .json({ message: "This week is locked. Contact your manager." });
    return;
  }

  const planning = await prisma.planning.upsert({
    where: { userId_date: { userId: user.id, date } },
    update: { statusId, weekNum, weekYear },
    create: { userId: user.id, statusId, date, weekNum, weekYear },
    include: { status: true, user: { select: { id: true, name: true } } },
  });

  res.json(planning);
});

/**
 * POST /api/planning/manager
 * Manager submits/updates a status for a specific user (skip lock check).
 * Body: { userId: string, date: ISO string, statusId: string }
 */
router.post("/manager", requireRole("MANAGER"), async (req, res) => {
  const {
    userId,
    date: dateStr,
    statusId,
  } = req.body as {
    userId: string;
    date: string;
    statusId: string;
  };

  if (!userId || !dateStr || !statusId) {
    res
      .status(400)
      .json({ message: "userId, date, and statusId are required" });
    return;
  }

  const date = new Date(dateStr);
  const weekNum = getISOWeekNumber(date);
  const weekYear = getISOWeekYear(date);

  const planning = await prisma.planning.upsert({
    where: { userId_date: { userId, date } },
    update: { statusId, weekNum, weekYear },
    create: { userId, statusId, date, weekNum, weekYear },
    include: { status: true, user: { select: { id: true, name: true } } },
  });

  res.json(planning);
});

/**
 * DELETE /api/planning/:id
 * Clear a day's status entry.
 */
router.delete("/:id", requireAuth(), async (req, res) => {
  const user = req.dbUser!;
  try {
    const entry = await prisma.planning.findUnique({
      where: { id: req.params.id },
    });
    if (!entry) {
      res.status(404).json({ message: "Not found" });
      return;
    }
    // Engineers can only delete their own entries
    if (user.role === "ENGINEER" && entry.userId !== user.id) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const lock = await prisma.weekLock.findUnique({
      where: {
        weekNum_weekYear: { weekNum: entry.weekNum, weekYear: entry.weekYear },
      },
    });
    if (lock?.locked && user.role === "ENGINEER") {
      res.status(403).json({ message: "This week is locked." });
      return;
    }

    await prisma.planning.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch {
    res.status(404).json({ message: "Not found" });
  }
});

// ── ISO week helpers ──────────────────────────────────────────────────────────
function getISOWeekNumber(date: Date): number {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function getISOWeekYear(date: Date): number {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  return d.getUTCFullYear();
}

export default router;

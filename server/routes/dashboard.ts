import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireRole } from "../lib/auth.js";

type PlanningWithRelations = Prisma.PlanningGetPayload<{
  include: {
    user: { select: { id: true; name: true; email: true; mission: true } };
    status: true;
  };
}>;
type UserWithMission = Prisma.UserGetPayload<{ include: { mission: true } }>;

const router = Router();

/**
 * GET /api/dashboard/manager
 * Returns today's on-site count, WFH count, missing submissions, and leave list.
 */
router.get("/manager", requireRole("MANAGER"), async (_req, res) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [planningsToday, allUsers] = await Promise.all([
    prisma.planning.findMany({
      where: { date: today },
      include: {
        user: { select: { id: true, name: true, email: true, mission: true } },
        status: true,
      },
    }) as Promise<PlanningWithRelations[]>,
    prisma.user.findMany({ include: { mission: true } }) as Promise<
      UserWithMission[]
    >,
  ]);

  const submittedIds = new Set(planningsToday.map((p) => p.userId));
  const missing = allUsers.filter((u) => !submittedIds.has(u.id));

  const onSite = planningsToday.filter(
    (p) => p.status.name === "On-Site",
  ).length;
  const wfh = planningsToday.filter(
    (p) => p.status.name === "Work From Home",
  ).length;
  const onLeave = planningsToday.filter((p) =>
    ["Paid Leave", "Sick Leave", "Unpaid Leave", "Public Holiday"].includes(
      p.status.name,
    ),
  );

  res.json({
    date: today,
    totalUsers: allUsers.length,
    onSite,
    wfh,
    onLeave: onLeave.map((p) => ({ user: p.user, status: p.status.name })),
    missingCount: missing.length,
    missing: missing.map((u) => ({
      id: u.id,
      name: u.name,
      mission: u.mission,
    })),
    planningsToday,
  });
});

/**
 * GET /api/dashboard/partner
 * Returns monthly trends and leave distribution for the current + previous month.
 */
router.get("/partner", requireRole("MANAGER", "PARTNER"), async (_req, res) => {
  const now = new Date();
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 2, 1),
  );
  const end = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0),
  );

  const plannings = (await prisma.planning.findMany({
    where: { date: { gte: start, lte: end } },
    include: { status: true },
  })) as Array<{ status: { name: string }; weekYear: number; weekNum: number }>;

  // Group by ISO week
  const weekMap: Record<
    string,
    { onSite: number; wfh: number; leave: number; week: string }
  > = {};
  for (const p of plannings) {
    const weekKey = `${p.weekYear}-W${String(p.weekNum).padStart(2, "0")}`;
    if (!weekMap[weekKey])
      weekMap[weekKey] = { onSite: 0, wfh: 0, leave: 0, week: weekKey };
    if (p.status.name === "On-Site") weekMap[weekKey].onSite++;
    else if (p.status.name === "Work From Home") weekMap[weekKey].wfh++;
    else if (
      ["Paid Leave", "Sick Leave", "Unpaid Leave", "Public Holiday"].includes(
        p.status.name,
      )
    )
      weekMap[weekKey].leave++;
  }

  // Leave distribution by type
  const leaveTypes = [
    "Paid Leave",
    "Sick Leave",
    "Unpaid Leave",
    "Public Holiday",
    "Training",
    "Study",
  ];
  const leaveDistribution = leaveTypes.map((type) => ({
    type,
    count: plannings.filter((p) => p.status.name === type).length,
  }));

  res.json({
    weeklyTrends: Object.values(weekMap).sort((a, b) =>
      a.week.localeCompare(b.week),
    ),
    leaveDistribution,
    totalPlannings: plannings.length,
  });
});

export default router;

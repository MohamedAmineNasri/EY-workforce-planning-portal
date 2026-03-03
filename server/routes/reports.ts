import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../lib/auth.js";

type ReportEntry = Prisma.PlanningGetPayload<{
  include: {
    user: { select: { id: true; name: true; email: true; mission: true } };
    status: true;
  };
}>;

const router = Router();

/**
 * GET /api/reports/export?weekNum=X&weekYear=Y&userId=Z&format=csv|json
 * - Engineer: can export their own data only
 * - Manager/Partner: can export any user or all users
 */
router.get("/export", requireAuth(), async (req, res) => {
  const weekNum = parseInt(req.query.weekNum as string);
  const weekYear = parseInt(req.query.weekYear as string);
  const userId = req.query.userId as string | undefined;
  const format =
    (req.query.format as string | undefined)?.toLowerCase() ?? "json";
  const user = req.dbUser!;

  if (isNaN(weekNum) || isNaN(weekYear)) {
    res.status(400).json({ message: "weekNum and weekYear are required" });
    return;
  }

  // Engineers can only export their own timesheet
  const targetUserId =
    user.role === "ENGINEER" ? user.id : (userId ?? undefined);

  const plannings = (await prisma.planning.findMany({
    where: {
      weekNum,
      weekYear,
      ...(targetUserId ? { userId: targetUserId } : {}),
    },
    include: {
      user: { select: { id: true, name: true, email: true, mission: true } },
      status: true,
    },
    orderBy: [{ user: { name: "asc" } }, { date: "asc" }],
  })) as ReportEntry[];

  if (format === "csv") {
    const header = "Name,Email,Mission,Date,Day,Status,Week,Year";
    const rows = plannings.map((p) =>
      [
        p.user.name,
        p.user.email,
        p.user.mission?.name ?? "",
        p.date.toISOString().split("T")[0],
        new Date(p.date).toLocaleDateString("en-US", { weekday: "short" }),
        p.status.name,
        p.weekNum,
        p.weekYear,
      ].join(","),
    );
    const csv = [header, ...rows].join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="timesheet-W${weekNum}-${weekYear}.csv"`,
    );
    res.send(csv);
    return;
  }

  // Aggregate by user into ReportRow[]
  const grouped = new Map<
    string,
    {
      userId: string;
      name: string;
      missionName: string | null;
      weekNum: number;
      weekYear: number;
      onSite: number;
      wfh: number;
      leave: number;
      total: number;
    }
  >();

  for (const p of plannings) {
    if (!grouped.has(p.userId)) {
      grouped.set(p.userId, {
        userId: p.userId,
        name: p.user.name,
        missionName: p.user.mission?.name ?? null,
        weekNum: p.weekNum,
        weekYear: p.weekYear,
        onSite: 0,
        wfh: 0,
        leave: 0,
        total: 0,
      });
    }
    const row = grouped.get(p.userId)!;
    const statusNameLower = p.status.name.toLowerCase();
    if (statusNameLower.includes("site") || statusNameLower === "on-site") {
      row.onSite++;
    } else if (
      statusNameLower.includes("wfh") ||
      statusNameLower.includes("remote") ||
      statusNameLower.includes("home")
    ) {
      row.wfh++;
    } else {
      row.leave++;
    }
    row.total++;
  }

  res.json(Array.from(grouped.values()));
});

export default router;

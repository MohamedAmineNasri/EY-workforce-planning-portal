import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware } from "@clerk/express";

import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import planningRouter from "./routes/planning.js";
import statusesRouter from "./routes/statuses.js";
import weeksRouter from "./routes/weeks.js";
import dashboardRouter from "./routes/dashboard.js";
import reportsRouter from "./routes/reports.js";
import missionsRouter from "./routes/missions.js";

const app = express();
const PORT = process.env.PORT ?? 3001;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

// Validates Clerk JWT on every request if present; adds auth info to req
app.use(clerkMiddleware());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/planning", planningRouter);
app.use("/api/statuses", statusesRouter);
app.use("/api/weeks", weeksRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/missions", missionsRouter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", timestamp: new Date() }),
);

// ── Global error handler ──────────────────────────────────────────────────────
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ message: err.message ?? "Internal server error" });
  },
);

app.listen(PORT, () => {
  console.log(`🚀  API server running on http://localhost:${PORT}`);
});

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

// ── CORS ──────────────────────────────────────────────────────────────────────
// Allow localhost for dev and the deployed Vercel origin for production.
// Set CORS_ORIGIN in Vercel environment variables to your production URL,
// e.g. https://ey-workforce-planning-portal.vercel.app
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CORS_ORIGIN,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  }),
);

// ── Middleware ────────────────────────────────────────────────────────────────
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

export default app;

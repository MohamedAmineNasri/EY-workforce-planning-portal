import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "./components/layout";
import { SignInPage } from "./components/sign-in-page";
import {
  ProtectedRoute,
  ManagerRoute,
  PartnerRoute,
} from "./components/protected-route";
import { EngineerDashboard } from "./components/engineer-dashboard";
import { ManagerDashboard } from "./components/manager-dashboard";
import { PartnerDashboard } from "./components/partner-dashboard";
import { WeeklyPlanningPage } from "./components/weekly-planning-page";
import { DepartmentPage } from "./components/department-page";
import { StatusManagementPage } from "./components/status-management-page";
import { MissionsManagementPage } from "./components/missions-management-page";
import { ReportsPage } from "./components/reports-page";
import { HistoryPage } from "./components/history-page";
import { ProfilePage } from "./components/profile-page";
import { useCurrentUser } from "@/lib/user-context";

/**
 * Smart index — engineers see their dashboard,
 * managers are redirected to /manager, partners to /partner.
 */
function IndexRedirect() {
  const { dbUser, loading } = useCurrentUser();
  if (loading || !dbUser) return null; // spinner handled by ProtectedRoute above
  if (dbUser.role === "MANAGER") return <Navigate to="/manager" replace />;
  if (dbUser.role === "PARTNER") return <Navigate to="/partner" replace />;
  return <EngineerDashboard />;
}

export const router = createBrowserRouter([
  // ── Public ────────────────────────────────────────────────────────────────
  { path: "/sign-in/*", Component: SignInPage },

  // ── Engineer + shared routes (any authenticated user) ─────────────────────
  {
    path: "/",
    Component: ProtectedRoute,
    children: [
      {
        Component: Layout,
        children: [
          { index: true, Component: IndexRedirect },
          { path: "weekly-planning", Component: WeeklyPlanningPage },
          { path: "history", Component: HistoryPage },
          { path: "reports", Component: ReportsPage },
          { path: "profile", Component: ProfilePage },
        ],
      },
    ],
  },

  // ── Manager-only ──────────────────────────────────────────────────────────
  {
    path: "/manager",
    Component: ManagerRoute,
    children: [
      {
        Component: Layout,
        children: [
          { index: true, Component: ManagerDashboard },
          { path: "department", Component: DepartmentPage },
          { path: "status-management", Component: StatusManagementPage },
          { path: "missions", Component: MissionsManagementPage },
        ],
      },
    ],
  },

  // ── Partner (+ manager read-only view) ────────────────────────────────────
  {
    path: "/partner",
    Component: PartnerRoute,
    children: [
      {
        Component: Layout,
        children: [{ index: true, Component: PartnerDashboard }],
      },
    ],
  },
]);

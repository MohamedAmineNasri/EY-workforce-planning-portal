import { useAuth } from "@clerk/clerk-react";
import { Navigate, Outlet } from "react-router";
import { useCurrentUser } from "@/lib/user-context";

type Role = "ENGINEER" | "MANAGER" | "PARTNER";

interface ProtectedRouteProps {
  roles?: Role[];
}

function Spinner() {
  return (
    <div className="min-h-screen bg-[#161D23] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
        <p className="text-[#999999] text-sm">Loading…</p>
      </div>
    </div>
  );
}

/**
 * Route guard that:
 * - Redirects unauthenticated users to /sign-in
 * - Shows a spinner while Clerk + DB user load
 * - Shows an "Access Denied" screen if the user lacks the required role
 */
export function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { isSignedIn, isLoaded } = useAuth();
  const { dbUser, loading } = useCurrentUser();

  if (!isLoaded || (isSignedIn && loading)) return <Spinner />;
  if (!isSignedIn) return <Navigate to="/sign-in" replace />;

  if (roles && dbUser && !roles.includes(dbUser.role)) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-[#333333] mb-2">
            Access Denied
          </h1>
          <p className="text-[#666666] mb-4">
            Your role ({dbUser.role.toLowerCase()}) cannot access this page.
          </p>
          <a href="/" className="text-sm text-[#1565C0] hover:underline">
            ← Back to dashboard
          </a>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

/** Only MANAGER can access children. */
export function ManagerRoute() {
  return <ProtectedRoute roles={["MANAGER"]} />;
}

/** MANAGER and PARTNER can access children. */
export function PartnerRoute() {
  return <ProtectedRoute roles={["MANAGER", "PARTNER"]} />;
}

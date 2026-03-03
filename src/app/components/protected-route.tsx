import { useAuth, useClerk } from "@clerk/clerk-react";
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
  const { signOut } = useClerk();
  const { dbUser, loading } = useCurrentUser();

  if (!isLoaded || (isSignedIn && loading)) return <Spinner />;
  if (!isSignedIn) return <Navigate to="/sign-in" replace />;

  // New user — account exists in Clerk but not yet approved by a manager.
  if (dbUser && !dbUser.verified) {
    return (
      <div
        className="min-h-screen bg-[#161D23] flex items-center justify-center"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        <div className="w-full max-w-[420px] text-center">
          <div className="flex justify-center mb-6">
            <img
              src="/EY.png"
              alt="EY"
              className="h-16 w-auto"
              style={{ objectFit: "contain" }}
            />
          </div>
          <div className="bg-[#1E2730] rounded-[8px] p-8 border border-[#2C3640]">
            <div className="w-14 h-14 rounded-full bg-[#FFE600]/10 flex items-center justify-center mx-auto mb-4">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFE600"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2
              className="text-white mb-2"
              style={{ fontSize: "20px", fontWeight: 700 }}
            >
              Account Pending Approval
            </h2>
            <p
              className="text-[#999999] mb-6"
              style={{ fontSize: "14px", lineHeight: "1.6" }}
            >
              Your account has been created but needs to be verified by a
              manager before you can access the platform. Please contact your
              manager to approve your account.
            </p>
            <p className="text-[#666666] mb-6" style={{ fontSize: "12px" }}>
              Signed in as{" "}
              <span className="text-[#CCCCCC]">{dbUser.email}</span>
            </p>
            <button
              onClick={() => signOut({ redirectUrl: "/sign-in" })}
              className="w-full h-[40px] border border-[#444] rounded-[4px] text-[#999999] hover:border-[#666] hover:text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
              style={{ fontSize: "14px", fontWeight: 500 }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Sign Out
            </button>
          </div>
          <p className="text-[#666666] mt-6" style={{ fontSize: "12px" }}>
            © {new Date().getFullYear()} EY Internal Tools
          </p>
        </div>
      </div>
    );
  }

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

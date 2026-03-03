import { SignIn } from "@clerk/clerk-react";

/**
 * Clerk-hosted sign-in page wrapped in EY's dark theme shell.
 * Clerk handles everything: email/password, OAuth (Microsoft), MFA, etc.
 */
export function SignInPage() {
  return (
    <div
      className="min-h-screen bg-[#161D23] flex flex-col items-center justify-center"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* EY Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="flex items-center gap-2 mb-3">
          <svg width="48" height="48" viewBox="0 0 40 40">
            <polygon points="20,4 36,36 4,36" fill="#FFE600" />
          </svg>
          <span
            className="text-white"
            style={{ fontSize: "36px", fontWeight: 700 }}
          >
            EY
          </span>
        </div>
        <p className="text-[#999999]" style={{ fontSize: "14px" }}>
          Workforce Planner — Digital Engineering
        </p>
      </div>

      {/* Clerk's pre-built SignIn component */}
      <SignIn
        routing="path"
        path="/sign-in"
        fallbackRedirectUrl="/"
        appearance={{
          variables: {
            colorPrimary: "#FFE600",
            colorBackground: "#1E2730",
            colorText: "#FFFFFF",
            colorInputBackground: "#2C3640",
            colorInputText: "#FFFFFF",
          },
          elements: {
            card: "shadow-2xl border border-[#2C3640]",
            headerTitle: "text-white",
            headerSubtitle: "text-[#999999]",
            formButtonPrimary:
              "bg-[#FFE600] text-[#1A1A1A] hover:bg-[#E6CF00] font-semibold",
            footerAction: "text-[#999999]",
          },
        }}
      />

      <p
        className="text-center text-[#999999] mt-8"
        style={{ fontSize: "12px" }}
      >
        © {new Date().getFullYear()} EY Internal Tools
      </p>
    </div>
  );
}

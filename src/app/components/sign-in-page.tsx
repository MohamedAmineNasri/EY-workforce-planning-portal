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
        <img
          src="/EY.png"
          alt="EY"
          className="h-16 w-auto mb-3"
          style={{ objectFit: "contain" }}
        />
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
            // White label text on OAuth social buttons (e.g. "Continue with Google")
            socialButtonsBlockButtonText: "!text-white",
            // Hide the "Don't have an account? Sign up" footer — registration
            // is managed by admins; new users must wait for manager approval.
            footerAction: "!hidden",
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

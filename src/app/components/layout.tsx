import { useState } from "react";
import { Outlet } from "react-router";
import { Sidebar } from "./sidebar";
import { Menu } from "lucide-react";

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      className="min-h-screen bg-white flex"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="ml-0 md:ml-[240px] flex-1 flex flex-col min-h-screen w-full">
        {/* Mobile-only top bar */}
        <div className="md:hidden h-14 bg-white border-b border-[#CCCCCC] flex items-center px-4 gap-3 sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-[4px] hover:bg-[#F5F5F5] transition-colors"
          >
            <Menu size={20} className="text-[#333333]" />
          </button>
          <div className="flex items-center gap-1.5">
            {/* <img src="/ey-logo.png" alt="EY" width={24} height={24} style={{ objectFit: "contain" }} /> */}
            <span
              style={{ fontSize: "16px", fontWeight: 700, color: "#333333" }}
            >
              EY Workforce
            </span>
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
}

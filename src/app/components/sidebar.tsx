import { NavLink } from "react-router";
import { useClerk } from "@clerk/clerk-react";
import {
  LayoutDashboard,
  Calendar,
  Building2,
  Settings,
  FileText,
  Clock,
  User,
  LogOut,
  BarChart3,
  X,
  Briefcase,
} from "lucide-react";
import { useCurrentUser } from "@/lib/user-context";

const ENGINEER_NAV = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/weekly-planning", icon: Calendar, label: "Weekly Planning" },
  { to: "/reports", icon: FileText, label: "Reports" },
  { to: "/history", icon: Clock, label: "History" },
  { to: "/profile", icon: User, label: "Profile" },
];

const MANAGER_NAV = [
  { to: "/manager", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/weekly-planning", icon: Calendar, label: "Weekly Planning" },
  { to: "/manager/department", icon: Building2, label: "Department Overview" },
  { to: "/manager/missions", icon: Briefcase, label: "Missions" },
  {
    to: "/manager/status-management",
    icon: Settings,
    label: "Status Management",
  },
  { to: "/reports", icon: FileText, label: "Reports" },
  { to: "/history", icon: Clock, label: "History" },
  { to: "/profile", icon: User, label: "Profile" },
];

const PARTNER_NAV = [
  { to: "/partner", icon: BarChart3, label: "Analytics" },
  { to: "/reports", icon: FileText, label: "Reports" },
  { to: "/profile", icon: User, label: "Profile" },
];

export function Sidebar({
  open = false,
  onClose,
}: {
  open?: boolean;
  onClose?: () => void;
}) {
  const { signOut } = useClerk();
  const { dbUser } = useCurrentUser();

  const navItems =
    dbUser?.role === "MANAGER"
      ? MANAGER_NAV
      : dbUser?.role === "PARTNER"
        ? PARTNER_NAV
        : ENGINEER_NAV;

  return (
    <aside
      className={`w-[240px] bg-[#1A2128] flex flex-col h-screen fixed left-0 top-0 z-40 transition-transform duration-300 ease-in-out ${
        open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
    >
      {/* Mobile close button */}
      <button
        onClick={onClose}
        className="md:hidden absolute top-4 right-3 p-1 text-[#666] hover:text-white transition-colors"
        aria-label="Close menu"
      >
        <X size={18} />
      </button>
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-3">
        <div className="flex items-center gap-2">
          {/* <img src="/ey-logo.png" alt="EY" width={32} height={32} style={{ objectFit: "contain" }} /> */}
          <span
            className="text-white"
            style={{ fontSize: "24px", fontWeight: 700 }}
          >
            EY
          </span>
        </div>
      </div>
      <div className="px-5 -mt-2 mb-6">
        <span className="text-[#999999]" style={{ fontSize: "12px" }}>
          Workforce Planner
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-0.5 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={
              item.to === "/" ||
              item.to === "/manager" ||
              item.to === "/partner"
            }
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[4px] transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#2A3340] text-[#FFE600] border-l-4 border-l-[#FFE600]"
                  : "text-[#999999] hover:text-white border-l-4 border-l-transparent"
              }`
            }
            style={{ fontSize: "14px" }}
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User info + Logout */}
      <div className="px-2 pb-4 border-t border-[#2A3340] pt-3 mt-2">
        {dbUser && (
          <div className="px-3 py-2 mb-1">
            <p className="text-white text-sm font-medium truncate">
              {dbUser.name}
            </p>
            <p className="text-[#666] text-xs capitalize">
              {dbUser.role.toLowerCase()}
            </p>
          </div>
        )}
        <button
          onClick={() => signOut({ redirectUrl: "/sign-in" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 text-[#999999] hover:text-white transition-colors rounded-[4px] cursor-pointer"
          style={{ fontSize: "14px" }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

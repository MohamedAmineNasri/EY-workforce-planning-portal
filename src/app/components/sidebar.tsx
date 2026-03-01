import { NavLink } from 'react-router';
import {
  LayoutDashboard, Calendar, Building2, Settings, FileText,
  Clock, User, LogOut
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/weekly-planning', icon: Calendar, label: 'Weekly Planning' },
  { to: '/department', icon: Building2, label: 'Department Overview' },
  { to: '/status-management', icon: Settings, label: 'Status Management' },
  { to: '/reports', icon: FileText, label: 'Reports' },
  { to: '/history', icon: Clock, label: 'History' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export function Sidebar() {
  return (
    <aside className="w-[240px] bg-[#1A2128] flex flex-col h-screen fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-3">
        <div className="flex items-center gap-1">
          {/* EY Logo - Yellow Triangle */}
          <svg width="32" height="32" viewBox="0 0 40 40">
            <polygon points="20,4 36,36 4,36" fill="#FFE600" />
          </svg>
          <span className="text-white" style={{ fontSize: '24px', fontWeight: 700 }}>EY</span>
        </div>
      </div>
      <div className="px-5 -mt-2 mb-6">
        <span className="text-[#999999]" style={{ fontSize: '12px' }}>Workforce Planner</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-0.5 px-2">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[4px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#2A3340] text-[#FFE600] border-l-4 border-l-[#FFE600]'
                  : 'text-[#999999] hover:text-white border-l-4 border-l-transparent'
              }`
            }
            style={{ fontSize: '14px' }}
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-2 pb-4 border-t border-[#2A3340] pt-3 mt-2">
        <NavLink
          to="/login"
          className="flex items-center gap-3 px-3 py-2.5 text-[#999999] hover:text-white transition-colors rounded-[4px] cursor-pointer"
          style={{ fontSize: '14px' }}
        >
          <LogOut size={18} />
          Logout
        </NavLink>
      </div>
    </aside>
  );
}

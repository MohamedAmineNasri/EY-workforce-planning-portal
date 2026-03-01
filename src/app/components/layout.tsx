import { Outlet } from 'react-router';
import { Sidebar } from './sidebar';

export function Layout() {
  return (
    <div className="min-h-screen bg-white flex" style={{ fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div className="ml-[240px] flex-1 flex flex-col min-h-screen max-w-[1440px]">
        <Outlet />
      </div>
    </div>
  );
}

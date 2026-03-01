import { Header } from './header';
import { WeeklyGrid } from './weekly-grid';

export function DepartmentPage() {
  return (
    <>
      <Header title="Department Overview" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <p className="text-[#999999] mb-6" style={{ fontSize: '14px' }}>
          Manage your team's weekly attendance. Click on cells to edit, or lock rows to prevent changes.
        </p>
        <WeeklyGrid isManager />
      </div>
    </>
  );
}

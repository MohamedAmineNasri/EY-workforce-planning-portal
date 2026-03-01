import { createBrowserRouter } from 'react-router';
import { Layout } from './components/layout';
import { LoginPage } from './components/login-page';
import { EngineerDashboard } from './components/engineer-dashboard';
import { ManagerDashboard } from './components/manager-dashboard';
import { PartnerDashboard } from './components/partner-dashboard';
import { WeeklyPlanningPage } from './components/weekly-planning-page';
import { DepartmentPage } from './components/department-page';
import { StatusManagementPage } from './components/status-management-page';
import { ReportsPage } from './components/reports-page';
import { HistoryPage } from './components/history-page';
import { ProfilePage } from './components/profile-page';

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: EngineerDashboard },
      { path: 'manager', Component: ManagerDashboard },
      { path: 'partner', Component: PartnerDashboard },
      { path: 'weekly-planning', Component: WeeklyPlanningPage },
      { path: 'department', Component: DepartmentPage },
      { path: 'status-management', Component: StatusManagementPage },
      { path: 'reports', Component: ReportsPage },
      { path: 'history', Component: HistoryPage },
      { path: 'profile', Component: ProfilePage },
    ],
  },
]);

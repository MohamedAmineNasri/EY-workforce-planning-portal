export interface Employee {
  id: string;
  name: string;
  initials: string;
  role: 'Engineer' | 'Manager' | 'Partner';
  mission: string;
  email: string;
  week: Record<string, string>;
}

export const EMPLOYEES: Employee[] = [
  { id: '1', name: 'Sarah Chen', initials: 'SC', role: 'Engineer', mission: 'Project Alpha', email: 'sarah.chen@ey.com', week: { Mon: 'On-Site', Tue: 'On-Site', Wed: 'Work From Home', Thu: 'On-Site', Fri: 'Work From Home' } },
  { id: '2', name: 'James Wilson', initials: 'JW', role: 'Engineer', mission: 'Project Alpha', email: 'james.wilson@ey.com', week: { Mon: 'On-Site', Tue: 'Work From Home', Wed: 'On-Site', Thu: 'Study / Alternance', Fri: '' } },
  { id: '3', name: 'Marie Dupont', initials: 'MD', role: 'Engineer', mission: 'Project Beta', email: 'marie.dupont@ey.com', week: { Mon: 'Work From Home', Tue: 'Work From Home', Wed: 'On-Site', Thu: 'On-Site', Fri: 'On-Site' } },
  { id: '4', name: 'Ahmed Hassan', initials: 'AH', role: 'Engineer', mission: 'Project Beta', email: 'ahmed.hassan@ey.com', week: { Mon: 'Paid Leave', Tue: 'Paid Leave', Wed: 'Paid Leave', Thu: 'Paid Leave', Fri: 'Paid Leave' } },
  { id: '5', name: 'Lisa Park', initials: 'LP', role: 'Engineer', mission: 'Project Gamma', email: 'lisa.park@ey.com', week: { Mon: 'On-Site', Tue: 'On-Site', Wed: 'Training', Thu: 'Training', Fri: 'Work From Home' } },
  { id: '6', name: 'Thomas Berger', initials: 'TB', role: 'Engineer', mission: 'Project Gamma', email: 'thomas.berger@ey.com', week: { Mon: 'Sick Leave', Tue: 'Sick Leave', Wed: '', Thu: '', Fri: '' } },
  { id: '7', name: 'Priya Sharma', initials: 'PS', role: 'Engineer', mission: 'Project Alpha', email: 'priya.sharma@ey.com', week: { Mon: 'On-Site', Tue: 'On-Site', Wed: 'On-Site', Thu: 'Work From Home', Fri: 'Work From Home' } },
  { id: '8', name: 'Carlos Mendez', initials: 'CM', role: 'Engineer', mission: 'Project Delta', email: 'carlos.mendez@ey.com', week: { Mon: 'Work From Home', Tue: 'On-Site', Wed: 'On-Site', Thu: 'On-Site', Fri: 'On-Site' } },
];

export const CURRENT_USER: Employee = {
  id: '1',
  name: 'Sarah Chen',
  initials: 'SC',
  role: 'Engineer',
  mission: 'Project Alpha',
  email: 'sarah.chen@ey.com',
  week: { Mon: 'On-Site', Tue: 'On-Site', Wed: 'Work From Home', Thu: 'On-Site', Fri: 'Work From Home' },
};

export const WEEKLY_HISTORY = [
  { week: 'Week 9', range: 'Feb 24 – Feb 28', onSite: 3, wfh: 2, leave: 0 },
  { week: 'Week 10', range: 'Mar 3 – Mar 7', onSite: 4, wfh: 1, leave: 0 },
  { week: 'Week 11', range: 'Mar 10 – Mar 14', onSite: 2, wfh: 2, leave: 1 },
  { week: 'Week 12', range: 'Mar 17 – Mar 21', onSite: 3, wfh: 2, leave: 0 },
];

export const MONTHLY_TRENDS = [
  { month: 'Jan W1', onSite: 62, wfh: 38 },
  { month: 'Jan W2', onSite: 58, wfh: 42 },
  { month: 'Jan W3', onSite: 65, wfh: 35 },
  { month: 'Jan W4', onSite: 60, wfh: 40 },
  { month: 'Feb W1', onSite: 55, wfh: 45 },
  { month: 'Feb W2', onSite: 63, wfh: 37 },
  { month: 'Feb W3', onSite: 68, wfh: 32 },
  { month: 'Feb W4', onSite: 61, wfh: 39 },
  { month: 'Mar W1', onSite: 58, wfh: 42 },
  { month: 'Mar W2', onSite: 64, wfh: 36 },
  { month: 'Mar W3', onSite: 60, wfh: 40 },
  { month: 'Mar W4', onSite: 66, wfh: 34 },
];

export const CAPACITY_DATA = [
  { day: 'Mon', 'On-Site': 5, 'Work From Home': 2, 'Leave': 1 },
  { day: 'Tue', 'On-Site': 4, 'Work From Home': 3, 'Leave': 1 },
  { day: 'Wed', 'On-Site': 4, 'Work From Home': 2, 'Leave': 2 },
  { day: 'Thu', 'On-Site': 3, 'Work From Home': 3, 'Leave': 2 },
  { day: 'Fri', 'On-Site': 3, 'Work From Home': 4, 'Leave': 1 },
];

export const LEAVE_DISTRIBUTION = [
  { type: 'Paid Leave', count: 12 },
  { type: 'Sick Leave', count: 5 },
  { type: 'Unpaid Leave', count: 2 },
  { type: 'Public Holiday', count: 8 },
  { type: 'Training', count: 6 },
];

export const MISSION_ATTENDANCE = [
  { mission: 'Project Alpha', attendance: 92, members: 3 },
  { mission: 'Project Beta', attendance: 85, members: 2 },
  { mission: 'Project Gamma', attendance: 78, members: 2 },
  { mission: 'Project Delta', attendance: 95, members: 1 },
];

export interface StatusConfig {
  id: string;
  name: string;
  color: string;
  type: 'System' | 'Custom';
  active: boolean;
}

export const STATUS_CONFIGS: StatusConfig[] = [
  { id: '1', name: 'On-Site', color: '#2E7D32', type: 'System', active: true },
  { id: '2', name: 'Work From Home', color: '#1565C0', type: 'System', active: true },
  { id: '3', name: 'Study / Alternance', color: '#6A1B9A', type: 'System', active: true },
  { id: '4', name: 'Paid Leave', color: '#E65100', type: 'System', active: true },
  { id: '5', name: 'Sick Leave', color: '#B71C1C', type: 'System', active: true },
  { id: '6', name: 'Public Holiday', color: '#37474F', type: 'System', active: true },
  { id: '7', name: 'Unpaid Leave', color: '#78909C', type: 'System', active: true },
  { id: '8', name: 'Training', color: '#00695C', type: 'Custom', active: true },
];

import { Header } from './header';
import { KPICard } from './ui-components';
import { EMPLOYEES, CAPACITY_DATA } from './mock-data';
import { Users, Home, Ban, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { WeeklyGrid } from './weekly-grid';

export function ManagerDashboard() {
  const onSiteToday = EMPLOYEES.filter(e => e.week.Mon === 'On-Site').length;
  const wfhToday = EMPLOYEES.filter(e => e.week.Mon === 'Work From Home').length;
  const onLeave = EMPLOYEES.filter(e => ['Paid Leave', 'Sick Leave', 'Unpaid Leave'].includes(e.week.Mon)).length;
  const missing = EMPLOYEES.filter(e => Object.values(e.week).some(v => v === '')).length;

  return (
    <>
      <Header title="Manager Dashboard" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-6 mb-6">
          <KPICard icon={<Users size={18} />} title="On-Site Today" value={onSiteToday} trend="+2 vs last week" />
          <KPICard icon={<Home size={18} />} title="WFH Today" value={wfhToday} />
          <KPICard icon={<Ban size={18} />} title="On Leave Today" value={onLeave} />
          <KPICard icon={<AlertTriangle size={18} />} title="Missing Submissions" value={missing} trend="Action needed" />
        </div>

        {/* Capacity Chart */}
        <div className="bg-white rounded-[6px] p-6 mb-6 border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <h3 className="text-[#333333] mb-4" style={{ fontSize: '16px', fontWeight: 600 }}>Office Capacity This Week</h3>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CAPACITY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                <XAxis dataKey="day" tick={{ fontSize: 13, fill: '#333' }} />
                <YAxis tick={{ fontSize: 13, fill: '#999' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="On-Site" stackId="a" fill="#2E7D32" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Work From Home" stackId="a" fill="#1565C0" />
                <Bar dataKey="Leave" stackId="a" fill="#E65100" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Grid */}
        <WeeklyGrid isManager />
      </div>
    </>
  );
}

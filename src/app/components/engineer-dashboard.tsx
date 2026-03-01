import { useNavigate } from 'react-router';
import { Header } from './header';
import { KPICard, PrimaryButton, StatusBadge, MissionTag } from './ui-components';
import { CURRENT_USER, WEEKLY_HISTORY } from './mock-data';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CalendarDays, Briefcase, CheckCircle } from 'lucide-react';

const statusSummary = [
  { name: 'On-Site', value: 3, color: '#2E7D32' },
  { name: 'WFH', value: 2, color: '#1565C0' },
];

export function EngineerDashboard() {
  const navigate = useNavigate();

  return (
    <>
      <Header title="Dashboard" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        {/* Welcome */}
        <div className="bg-[#F5F5F5] rounded-[6px] p-6 mb-6 flex items-center justify-between" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div>
            <h2 className="text-[#333333]" style={{ fontSize: '24px', fontWeight: 700 }}>Good morning, {CURRENT_USER.name.split(' ')[0]}</h2>
            <p className="text-[#999999] mt-1" style={{ fontSize: '14px' }}>Here's your weekly overview</p>
          </div>
          <span className="bg-[#FFE600] text-[#333333] px-3 py-1 rounded-[4px]" style={{ fontSize: '13px', fontWeight: 600 }}>Week 10</span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-[6px] p-6 border-l-4 border-l-[#FFE600]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <div className="flex items-center gap-2 mb-4 text-[#999999]" style={{ fontSize: '12px' }}>
              <CalendarDays size={16} />
              This Week's Status
            </div>
            <div className="h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusSummary} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value">
                    {statusSummary.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-3 mt-2 justify-center">
              {statusSummary.map((s) => (
                <div key={s.name} className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <span style={{ fontSize: '11px', color: '#999' }}>{s.name}: {s.value}</span>
                </div>
              ))}
            </div>
          </div>

          <KPICard icon={<CheckCircle size={18} />} title="Days Remaining to Submit" value={2} trend="Due Friday" />
          <KPICard icon={<Briefcase size={18} />} title="Current Mission" value={CURRENT_USER.mission} />
        </div>

        {/* Quick Action */}
        <div className="mb-6">
          <PrimaryButton onClick={() => navigate('/weekly-planning')}>Edit My Planning</PrimaryButton>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-[6px] border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <div className="px-6 py-4 border-b border-[#CCCCCC]">
            <h3 className="text-[#333333]" style={{ fontSize: '16px', fontWeight: 600 }}>Recent History</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="bg-[#F5F5F5]">
                <th className="text-left px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>Week</th>
                <th className="text-left px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>Period</th>
                <th className="text-center px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>On-Site</th>
                <th className="text-center px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>WFH</th>
                <th className="text-center px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>Leave</th>
              </tr>
            </thead>
            <tbody>
              {WEEKLY_HISTORY.map((row, i) => (
                <tr key={row.week} className={i % 2 === 1 ? 'bg-[#F9F9F9]' : ''}>
                  <td className="px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>{row.week}</td>
                  <td className="px-6 py-3 text-[#999999]" style={{ fontSize: '13px' }}>{row.range}</td>
                  <td className="px-6 py-3 text-center"><StatusBadge status="On-Site" /><span className="ml-1" style={{ fontSize: '12px' }}>{row.onSite}</span></td>
                  <td className="px-6 py-3 text-center"><StatusBadge status="Work From Home" /><span className="ml-1" style={{ fontSize: '12px' }}>{row.wfh}</span></td>
                  <td className="px-6 py-3 text-center text-[#999999]" style={{ fontSize: '13px' }}>{row.leave}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

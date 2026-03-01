import { Header } from './header';
import { MONTHLY_TRENDS, LEAVE_DISTRIBUTION, MISSION_ATTENDANCE } from './mock-data';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar,
} from 'recharts';

const donutData = [
  { name: 'On-Site', value: 62 },
  { name: 'WFH', value: 38 },
];

const DONUT_COLORS = ['#FFE600', '#1565C0'];

export function PartnerDashboard() {
  return (
    <>
      <Header title="Partner Dashboard" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        {/* Top Charts */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Monthly Trend */}
          <div className="bg-white rounded-[6px] p-6 border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 className="text-[#333333] mb-4" style={{ fontSize: '16px', fontWeight: 600 }}>On-Site vs WFH Trend (3 Months)</h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MONTHLY_TRENDS}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#999' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#999' }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="onSite" name="On-Site %" stroke="#FFE600" strokeWidth={2.5} dot={{ fill: '#FFE600' }} />
                  <Line type="monotone" dataKey="wfh" name="WFH %" stroke="#1565C0" strokeWidth={2} dot={{ fill: '#1565C0' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Donut */}
          <div className="bg-white rounded-[6px] p-6 border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 className="text-[#333333] mb-4" style={{ fontSize: '16px', fontWeight: 600 }}>WFH vs On-Site Ratio (This Month)</h3>
            <div className="h-[260px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                    {donutData.map((entry, i) => (
                      <Cell key={entry.name} fill={DONUT_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-2 gap-6">
          {/* Leave Distribution */}
          <div className="bg-white rounded-[6px] p-6 border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 className="text-[#333333] mb-4" style={{ fontSize: '16px', fontWeight: 600 }}>Leave Distribution by Type</h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={LEAVE_DISTRIBUTION} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#999' }} />
                  <YAxis type="category" dataKey="type" width={100} tick={{ fontSize: 12, fill: '#333' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#FFE600" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Mission Attendance */}
          <div className="bg-white rounded-[6px] p-6 border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <h3 className="text-[#333333] mb-4" style={{ fontSize: '16px', fontWeight: 600 }}>Attendance by Mission / Project</h3>
            <table className="w-full">
              <thead>
                <tr className="bg-[#F5F5F5]">
                  <th className="text-left px-4 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>Mission</th>
                  <th className="text-center px-4 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>Members</th>
                  <th className="text-center px-4 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {MISSION_ATTENDANCE.map((row, i) => (
                  <tr key={row.mission} className={i % 2 === 1 ? 'bg-[#F9F9F9]' : ''}>
                    <td className="px-4 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 500 }}>{row.mission}</td>
                    <td className="px-4 py-3 text-center text-[#999999]" style={{ fontSize: '13px' }}>{row.members}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-20 h-2 bg-[#EEEEEE] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${row.attendance}%`, backgroundColor: row.attendance > 90 ? '#2E7D32' : row.attendance > 80 ? '#FFE600' : '#E65100' }} />
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#333' }}>{row.attendance}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

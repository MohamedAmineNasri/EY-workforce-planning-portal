import { useState } from 'react';
import { Header } from './header';
import { PrimaryButton, SecondaryButton, SelectField, FilterBar, StatusBadge } from './ui-components';
import { EMPLOYEES } from './mock-data';
import { Download, FileText, Filter } from 'lucide-react';

const REPORT_DATA = [
  { week: 'Week 10', employee: 'Sarah Chen', mission: 'Project Alpha', onSite: 3, wfh: 2, leave: 0, total: 5 },
  { week: 'Week 10', employee: 'James Wilson', mission: 'Project Alpha', onSite: 2, wfh: 1, leave: 0, total: 3 },
  { week: 'Week 10', employee: 'Marie Dupont', mission: 'Project Beta', onSite: 3, wfh: 2, leave: 0, total: 5 },
  { week: 'Week 10', employee: 'Ahmed Hassan', mission: 'Project Beta', onSite: 0, wfh: 0, leave: 5, total: 5 },
  { week: 'Week 10', employee: 'Lisa Park', mission: 'Project Gamma', onSite: 2, wfh: 1, leave: 0, total: 3 },
  { week: 'Week 10', employee: 'Thomas Berger', mission: 'Project Gamma', onSite: 0, wfh: 0, leave: 2, total: 2 },
  { week: 'Week 10', employee: 'Priya Sharma', mission: 'Project Alpha', onSite: 3, wfh: 2, leave: 0, total: 5 },
  { week: 'Week 10', employee: 'Carlos Mendez', mission: 'Project Delta', onSite: 4, wfh: 1, leave: 0, total: 5 },
];

export function ReportsPage() {
  const [period, setPeriod] = useState('week');
  const [mission, setMission] = useState('All');

  return (
    <>
      <Header title="Reports" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <FilterBar>
            <SelectField
              label="Period"
              value={period}
              onChange={setPeriod}
              options={[
                { value: 'week', label: 'This Week' },
                { value: 'month', label: 'This Month' },
                { value: 'quarter', label: 'This Quarter' },
              ]}
            />
            <SelectField
              label="Mission"
              value={mission}
              onChange={setMission}
              options={[
                { value: 'All', label: 'All Missions' },
                { value: 'Project Alpha', label: 'Project Alpha' },
                { value: 'Project Beta', label: 'Project Beta' },
                { value: 'Project Gamma', label: 'Project Gamma' },
                { value: 'Project Delta', label: 'Project Delta' },
              ]}
            />
          </FilterBar>
          <div className="flex gap-3">
            <SecondaryButton>
              <span className="flex items-center gap-2"><FileText size={14} /> PDF</span>
            </SecondaryButton>
            <PrimaryButton>
              <span className="flex items-center gap-2"><Download size={14} /> Export CSV</span>
            </PrimaryButton>
          </div>
        </div>

        {/* Summary Row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Employees', value: EMPLOYEES.length },
            { label: 'Avg. On-Site Days', value: '3.2' },
            { label: 'Total Leave Days', value: '7' },
            { label: 'Submission Rate', value: '87%' },
          ].map((item) => (
            <div key={item.label} className="bg-[#F5F5F5] rounded-[6px] p-4 text-center">
              <div className="text-[#999999] mb-1" style={{ fontSize: '12px' }}>{item.label}</div>
              <div className="text-[#333333]" style={{ fontSize: '24px', fontWeight: 700 }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Report Table */}
        <div className="bg-white rounded-[6px] border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <table className="w-full">
            <thead>
              <tr className="bg-[#F5F5F5]">
                {['Week', 'Employee', 'Mission', 'On-Site', 'WFH', 'Leave', 'Total'].map((h) => (
                  <th key={h} className="text-left px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {REPORT_DATA.filter(r => mission === 'All' || r.mission === mission).map((row, i) => (
                <tr key={`${row.employee}-${i}`} className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 ${i % 2 === 1 ? 'bg-[#F9F9F9]' : ''}`}>
                  <td className="px-6 py-3 text-[#999999]" style={{ fontSize: '13px' }}>{row.week}</td>
                  <td className="px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 500 }}>{row.employee}</td>
                  <td className="px-6 py-3">
                    <span className="px-2 py-0.5 bg-[#EEEEEE] text-[#333] rounded-[3px]" style={{ fontSize: '12px' }}>{row.mission}</span>
                  </td>
                  <td className="px-6 py-3 text-[#333333]" style={{ fontSize: '13px' }}>{row.onSite}</td>
                  <td className="px-6 py-3 text-[#333333]" style={{ fontSize: '13px' }}>{row.wfh}</td>
                  <td className="px-6 py-3 text-[#333333]" style={{ fontSize: '13px' }}>{row.leave}</td>
                  <td className="px-6 py-3 text-[#333333]" style={{ fontSize: '14px', fontWeight: 600 }}>{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

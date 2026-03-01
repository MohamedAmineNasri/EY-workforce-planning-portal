import { useState } from 'react';
import { Header } from './header';
import { SelectField, FilterBar, StatusBadge } from './ui-components';

const HISTORY_DATA = [
  { date: 'Mar 1, 2026', day: 'Mon', status: 'On-Site', changedBy: 'Self', timestamp: '09:12 AM' },
  { date: 'Feb 28, 2026', day: 'Fri', status: 'Work From Home', changedBy: 'Self', timestamp: '08:45 AM' },
  { date: 'Feb 27, 2026', day: 'Thu', status: 'On-Site', changedBy: 'Self', timestamp: '09:00 AM' },
  { date: 'Feb 26, 2026', day: 'Wed', status: 'On-Site', changedBy: 'Self', timestamp: '08:30 AM' },
  { date: 'Feb 25, 2026', day: 'Tue', status: 'Work From Home', changedBy: 'Self', timestamp: '09:15 AM' },
  { date: 'Feb 24, 2026', day: 'Mon', status: 'On-Site', changedBy: 'Self', timestamp: '08:50 AM' },
  { date: 'Feb 21, 2026', day: 'Fri', status: 'Paid Leave', changedBy: 'Manager', timestamp: '02:30 PM' },
  { date: 'Feb 20, 2026', day: 'Thu', status: 'Training', changedBy: 'Manager', timestamp: '10:00 AM' },
  { date: 'Feb 19, 2026', day: 'Wed', status: 'On-Site', changedBy: 'Self', timestamp: '09:05 AM' },
  { date: 'Feb 18, 2026', day: 'Tue', status: 'On-Site', changedBy: 'Self', timestamp: '08:40 AM' },
];

export function HistoryPage() {
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? HISTORY_DATA : HISTORY_DATA.filter(h => h.status === filter);

  return (
    <>
      <Header title="History" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <p className="text-[#999999]" style={{ fontSize: '14px' }}>Your attendance change log</p>
          <FilterBar>
            <SelectField
              label="Status"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'All', label: 'All Statuses' },
                { value: 'On-Site', label: 'On-Site' },
                { value: 'Work From Home', label: 'WFH' },
                { value: 'Paid Leave', label: 'Leave' },
                { value: 'Training', label: 'Training' },
              ]}
            />
          </FilterBar>
        </div>

        <div className="bg-white rounded-[6px] border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
          <table className="w-full">
            <thead>
              <tr className="bg-[#F5F5F5]">
                {['Date', 'Day', 'Status', 'Changed By', 'Time'].map((h) => (
                  <th key={h} className="text-left px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={`${row.date}-${row.day}`} className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 ${i % 2 === 1 ? 'bg-[#F9F9F9]' : ''}`}>
                  <td className="px-6 py-3 text-[#333333]" style={{ fontSize: '13px', fontWeight: 500 }}>{row.date}</td>
                  <td className="px-6 py-3 text-[#999999]" style={{ fontSize: '13px' }}>{row.day}</td>
                  <td className="px-6 py-3"><StatusBadge status={row.status} /></td>
                  <td className="px-6 py-3 text-[#999999]" style={{ fontSize: '13px' }}>{row.changedBy}</td>
                  <td className="px-6 py-3 text-[#999999]" style={{ fontSize: '13px' }}>{row.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

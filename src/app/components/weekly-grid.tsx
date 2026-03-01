import { useState } from 'react';
import { Avatar, StatusBadge, MissionTag, StatusDropdown, SelectField, FilterBar } from './ui-components';
import { EMPLOYEES, Employee } from './mock-data';
import { Lock, Unlock, Pencil } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export function WeeklyGrid({ isManager = false }: { isManager?: boolean }) {
  const [employees, setEmployees] = useState<Employee[]>(EMPLOYEES);
  const [lockedRows, setLockedRows] = useState<Set<string>>(new Set());
  const [editingCell, setEditingCell] = useState<{ id: string; day: string } | null>(null);
  const [missionFilter, setMissionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const missions = ['All', ...new Set(EMPLOYEES.map((e) => e.mission))];
  const filtered = employees.filter((e) => {
    if (missionFilter !== 'All' && e.mission !== missionFilter) return false;
    if (statusFilter !== 'All' && !Object.values(e.week).includes(statusFilter)) return false;
    return true;
  });

  const updateStatus = (id: string, day: string, status: string) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, week: { ...e.week, [day]: status } } : e))
    );
  };

  const toggleLock = (id: string) => {
    setLockedRows((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="bg-white rounded-[6px] border border-[#CCCCCC]" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
      <div className="px-6 py-4 border-b border-[#CCCCCC] flex items-center justify-between">
        <h3 className="text-[#333333]" style={{ fontSize: '16px', fontWeight: 600 }}>
          {isManager ? 'Department Planning' : 'My Weekly Planning'}
        </h3>
        <FilterBar>
          <SelectField
            label="Mission"
            value={missionFilter}
            onChange={setMissionFilter}
            options={missions.map((m) => ({ value: m, label: m }))}
          />
          <SelectField
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'All', label: 'All Statuses' },
              { value: 'On-Site', label: 'On-Site' },
              { value: 'Work From Home', label: 'Work From Home' },
              { value: 'Paid Leave', label: 'Paid Leave' },
              { value: 'Sick Leave', label: 'Sick Leave' },
            ]}
          />
          {(missionFilter !== 'All' || statusFilter !== 'All') && (
            <button
              onClick={() => { setMissionFilter('All'); setStatusFilter('All'); }}
              className="text-[#999999] hover:text-[#333333] cursor-pointer mt-4"
              style={{ fontSize: '12px' }}
            >
              Reset filters
            </button>
          )}
        </FilterBar>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#F5F5F5]">
              <th className="text-left px-6 py-3 text-[#333333] min-w-[200px]" style={{ fontSize: '13px', fontWeight: 600 }}>Employee</th>
              <th className="text-left px-4 py-3 text-[#333333] min-w-[120px]" style={{ fontSize: '13px', fontWeight: 600 }}>Mission</th>
              {DAYS.map((d) => (
                <th key={d} className="text-center px-4 py-3 text-[#333333] min-w-[130px]" style={{ fontSize: '13px', fontWeight: 600 }}>{d}</th>
              ))}
              <th className="text-center px-4 py-3 text-[#333333] w-[80px]" style={{ fontSize: '13px', fontWeight: 600 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp, i) => {
              const isLocked = lockedRows.has(emp.id);
              return (
                <tr
                  key={emp.id}
                  className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 transition-colors ${i % 2 === 1 ? 'bg-[#F9F9F9]' : ''} ${isLocked ? 'opacity-60' : ''}`}
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar initials={emp.initials} />
                      <div>
                        <div className="text-[#333333]" style={{ fontSize: '14px', fontWeight: 600 }}>{emp.name}</div>
                        <span className="text-[#999999]" style={{ fontSize: '11px' }}>{emp.role}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><MissionTag mission={emp.mission} /></td>
                  {DAYS.map((day) => {
                    const status = emp.week[day];
                    const isEditing = editingCell?.id === emp.id && editingCell?.day === day;
                    return (
                      <td key={day} className="px-4 py-3 text-center relative">
                        {isLocked ? (
                          status ? <StatusBadge status={status} /> : <span className="text-[#CCCCCC]">—</span>
                        ) : (
                          <div
                            className="cursor-pointer inline-block"
                            onClick={() => {
                              if (!isLocked && (isManager || emp.id === '1')) {
                                setEditingCell(isEditing ? null : { id: emp.id, day });
                              }
                            }}
                          >
                            {status ? <StatusBadge status={status} /> : <span className="text-[#CCCCCC]">—</span>}
                          </div>
                        )}
                        {isEditing && (
                          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1">
                            <StatusDropdown
                              value={status}
                              onChange={(v) => updateStatus(emp.id, day, v)}
                              onClose={() => setEditingCell(null)}
                            />
                          </div>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {isManager && (
                        <button
                          onClick={() => toggleLock(emp.id)}
                          className="p-1.5 rounded hover:bg-[#F5F5F5] cursor-pointer text-[#999999] hover:text-[#333333]"
                        >
                          {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                        </button>
                      )}
                      {!isLocked && (
                        <button className="p-1.5 rounded hover:bg-[#F5F5F5] cursor-pointer text-[#999999] hover:text-[#333333]">
                          <Pencil size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

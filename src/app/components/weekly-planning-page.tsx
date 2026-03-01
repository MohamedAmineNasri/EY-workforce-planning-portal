import { Header } from './header';
import { WeeklyGrid } from './weekly-grid';
import { WeekPicker } from './ui-components';
import { useState } from 'react';

export function WeeklyPlanningPage() {
  const [week, setWeek] = useState(10);

  return (
    <>
      <Header title="Weekly Planning" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <p className="text-[#999999]" style={{ fontSize: '14px' }}>
            Click on any cell to update your status for the day.
          </p>
          <WeekPicker
            week={week}
            range="Mar 2 – Mar 6, 2026"
            onPrev={() => setWeek(w => Math.max(1, w - 1))}
            onNext={() => setWeek(w => Math.min(52, w + 1))}
          />
        </div>
        <WeeklyGrid />
      </div>
    </>
  );
}

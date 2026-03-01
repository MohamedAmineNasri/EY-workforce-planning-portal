import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Avatar } from './ui-components';
import { WeekPicker } from './ui-components';

export function Header({ title }: { title: string }) {
  const [week, setWeek] = useState(10);
  const ranges: Record<number, string> = {
    8: 'Feb 17 – Feb 21',
    9: 'Feb 24 – Feb 28',
    10: 'Mar 2 – Mar 6',
    11: 'Mar 9 – Mar 13',
    12: 'Mar 16 – Mar 20',
  };

  return (
    <header className="h-16 bg-white border-b border-[#CCCCCC] flex items-center justify-between px-8">
      <h1 className="text-[#333333]" style={{ fontSize: '20px', fontWeight: 700 }}>{title}</h1>
      <div className="flex items-center gap-6">
        <WeekPicker
          week={week}
          range={ranges[week] || 'Mar 2 – Mar 6'}
          onPrev={() => setWeek((w) => Math.max(1, w - 1))}
          onNext={() => setWeek((w) => Math.min(52, w + 1))}
        />
        <div className="relative cursor-pointer">
          <Bell size={20} className="text-[#999999] hover:text-[#333333] transition-colors" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#B71C1C] rounded-full flex items-center justify-center text-white" style={{ fontSize: '10px' }}>3</span>
        </div>
        <div className="flex items-center gap-3">
          <Avatar initials="SC" size={36} />
          <div>
            <div className="text-[#333333]" style={{ fontSize: '14px', fontWeight: 600 }}>Sarah Chen</div>
            <span className="text-[#999999]" style={{ fontSize: '11px' }}>Engineer</span>
          </div>
        </div>
      </div>
    </header>
  );
}

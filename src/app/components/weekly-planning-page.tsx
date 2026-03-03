import { useState } from "react";
import { Header } from "./header";
import { WeeklyGrid } from "./weekly-grid";
import { WeekPicker } from "./ui-components";
import { getISOWeek, formatWeekRange } from "@/lib/hooks";
import { useCurrentUser } from "@/lib/user-context";

export function WeeklyPlanningPage() {
  const { dbUser } = useCurrentUser();
  const isManager = dbUser?.role === "MANAGER";

  const current = getISOWeek();
  const [weekNum, setWeekNum] = useState(current.weekNum);
  const [weekYear, setWeekYear] = useState(current.weekYear);

  const goBack = () => {
    if (weekNum > 1) {
      setWeekNum((w) => w - 1);
    } else {
      setWeekNum(52);
      setWeekYear((y) => y - 1);
    }
  };
  const goNext = () => {
    if (weekNum < 52) {
      setWeekNum((w) => w + 1);
    } else {
      setWeekNum(1);
      setWeekYear((y) => y + 1);
    }
  };

  return (
    <>
      <Header title="Weekly Planning" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <p className="text-[#999999]" style={{ fontSize: "14px" }}>
            {isManager
              ? "Manage your department's weekly attendance."
              : "Click on any cell to update your status for the day."}
          </p>
          <WeekPicker
            week={weekNum}
            range={formatWeekRange(weekNum, weekYear)}
            onPrev={goBack}
            onNext={goNext}
          />
        </div>
        <WeeklyGrid
          weekNum={weekNum}
          weekYear={weekYear}
          isManager={isManager}
        />
      </div>
    </>
  );
}

import { useMemo, useState } from "react";
import { Header } from "./header";
import { KPICard } from "./ui-components";
import { Users, Home, Ban, AlertTriangle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { WeeklyGrid } from "./weekly-grid";
import { useManagerDashboard, getISOWeek, formatWeekRange } from "@/lib/hooks";

export function ManagerDashboard() {
  const { data, loading } = useManagerDashboard();
  const current = getISOWeek();
  const [weekNum, setWeekNum] = useState(current.weekNum);
  const [weekYear, setWeekYear] = useState(current.weekYear);

  const goBack = () => {
    if (weekNum > 1) setWeekNum((w) => w - 1);
    else {
      setWeekNum(52);
      setWeekYear((y) => y - 1);
    }
  };
  const goNext = () => {
    if (weekNum < 52) setWeekNum((w) => w + 1);
    else {
      setWeekNum(1);
      setWeekYear((y) => y + 1);
    }
  };

  const capacityData = useMemo(() => {
    if (!data?.planningsToday) return [];
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    return days.map((day) => {
      let onSite = 0;
      let wfh = 0;
      let leave = 0;
      for (const p of data.planningsToday) {
        const name = p.status.name;
        if (name === "On-Site") onSite++;
        else if (name === "Work From Home") wfh++;
        else leave++;
      }
      return { day, "On-Site": onSite, "Work From Home": wfh, Leave: leave };
    });
  }, [data]);

  if (loading) {
    return (
      <>
        <Header title="Manager Dashboard" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Manager Dashboard" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-6 mb-6">
          <KPICard
            icon={<Users size={18} />}
            title="On-Site Today"
            value={data?.onSite ?? 0}
          />
          <KPICard
            icon={<Home size={18} />}
            title="WFH Today"
            value={data?.wfh ?? 0}
          />
          <KPICard
            icon={<Ban size={18} />}
            title="On Leave Today"
            value={data?.onLeave?.length ?? 0}
          />
          <KPICard
            icon={<AlertTriangle size={18} />}
            title="Missing Submissions"
            value={data?.missingCount ?? 0}
            trend={data && data.missingCount > 0 ? "Action needed" : undefined}
          />
        </div>

        {/* Capacity Chart */}
        <div
          className="bg-white rounded-[6px] p-6 mb-6 border border-[#CCCCCC]"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          <h3
            className="text-[#333333] mb-4"
            style={{ fontSize: "16px", fontWeight: 600 }}
          >
            Office Capacity This Week
          </h3>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={capacityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEEEEE" />
                <XAxis dataKey="day" tick={{ fontSize: 13, fill: "#333" }} />
                <YAxis tick={{ fontSize: 13, fill: "#999" }} />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="On-Site"
                  stackId="a"
                  fill="#2E7D32"
                  radius={[0, 0, 0, 0]}
                />
                <Bar dataKey="Work From Home" stackId="a" fill="#1565C0" />
                <Bar
                  dataKey="Leave"
                  stackId="a"
                  fill="#E65100"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Grid */}
        <div className="flex items-center justify-between mb-3">
          <h3
            className="text-[#333333]"
            style={{ fontSize: "16px", fontWeight: 600 }}
          >
            Department — {formatWeekRange(weekNum, weekYear)}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={goBack}
              className="px-3 py-1.5 border border-[#CCCCCC] rounded-[4px] text-[#333] hover:bg-[#F5F5F5] cursor-pointer"
              style={{ fontSize: "13px" }}
            >
              ‹ Prev
            </button>
            <span className="text-[#999]" style={{ fontSize: "13px" }}>
              Week {weekNum}
            </span>
            <button
              onClick={goNext}
              className="px-3 py-1.5 border border-[#CCCCCC] rounded-[4px] text-[#333] hover:bg-[#F5F5F5] cursor-pointer"
              style={{ fontSize: "13px" }}
            >
              Next ›
            </button>
          </div>
        </div>
        <WeeklyGrid weekNum={weekNum} weekYear={weekYear} isManager />
      </div>
    </>
  );
}

import { useMemo } from "react";
import { useNavigate } from "react-router";
import { Header } from "./header";
import { KPICard, PrimaryButton, StatusBadge } from "./ui-components";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { CalendarDays, Briefcase, CheckCircle } from "lucide-react";
import { useCurrentUser } from "@/lib/user-context";
import {
  usePlanning,
  useMyHistory,
  getISOWeek,
  groupByWeek,
} from "@/lib/hooks";

const STATUS_COLORS: Record<string, string> = {
  "On-Site": "#2E7D32",
  "Work From Home": "#1565C0",
  "Paid Leave": "#E65100",
  "Sick Leave": "#B71C1C",
};

export function EngineerDashboard() {
  const navigate = useNavigate();
  const { dbUser, loading: userLoading } = useCurrentUser();
  const { weekNum, weekYear } = getISOWeek();

  const { data: plannings, loading: planningLoading } = usePlanning(
    weekNum,
    weekYear,
  );
  const { entries, loading: historyLoading } = useMyHistory(6);

  const statusSummary = useMemo(() => {
    const counts: Record<
      string,
      { name: string; value: number; color: string }
    > = {};
    for (const p of plannings) {
      const name = p.status.name;
      if (!counts[name]) {
        counts[name] = {
          name,
          value: 0,
          color: p.status.color ?? STATUS_COLORS[name] ?? "#999",
        };
      }
      counts[name].value++;
    }
    return Object.values(counts);
  }, [plannings]);

  const weekHistory = useMemo(() => groupByWeek(entries), [entries]);
  const daysSubmitted = plannings.length;
  const loading = userLoading || planningLoading;

  if (loading) {
    return (
      <>
        <Header title="Dashboard" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  const firstName = dbUser?.name?.split(" ")[0] ?? "there";
  const missionName = dbUser?.mission?.name ?? "—";

  return (
    <>
      <Header title="Dashboard" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        {/* Welcome */}
        <div
          className="bg-[#F5F5F5] rounded-[6px] p-6 mb-6 flex items-center justify-between"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          <div>
            <h2
              className="text-[#333333]"
              style={{ fontSize: "24px", fontWeight: 700 }}
            >
              Good morning, {firstName}
            </h2>
            <p className="text-[#999999] mt-1" style={{ fontSize: "14px" }}>
              Here's your weekly overview
            </p>
          </div>
          <span
            className="bg-[#FFE600] text-[#333333] px-3 py-1 rounded-[4px]"
            style={{ fontSize: "13px", fontWeight: 600 }}
          >
            Week {weekNum}
          </span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          <div
            className="bg-white rounded-[6px] p-6 border-l-4 border-l-[#FFE600]"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <div
              className="flex items-center gap-2 mb-4 text-[#999999]"
              style={{ fontSize: "12px" }}
            >
              <CalendarDays size={16} />
              This Week's Status
            </div>
            {statusSummary.length > 0 ? (
              <>
                <div className="h-[120px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusSummary}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={50}
                        dataKey="value"
                      >
                        {statusSummary.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-3 mt-2 justify-center flex-wrap">
                  {statusSummary.map((s) => (
                    <div key={s.name} className="flex items-center gap-1">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      <span style={{ fontSize: "11px", color: "#999" }}>
                        {s.name}: {s.value}d
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div
                className="h-[140px] flex items-center justify-center text-[#CCCCCC]"
                style={{ fontSize: "13px" }}
              >
                No submissions yet this week
              </div>
            )}
          </div>

          <KPICard
            icon={<CheckCircle size={18} />}
            title="Days Submitted This Week"
            value={daysSubmitted}
            trend={
              daysSubmitted >= 5
                ? "All 5 days done!"
                : `${5 - daysSubmitted} remaining`
            }
          />
          <KPICard
            icon={<Briefcase size={18} />}
            title="Current Mission"
            value={missionName}
          />
        </div>

        {/* Quick Action */}
        <div className="mb-6">
          <PrimaryButton onClick={() => navigate("/weekly-planning")}>
            Edit My Planning
          </PrimaryButton>
        </div>

        {/* History Table */}
        <div
          className="bg-white rounded-[6px] border border-[#CCCCCC]"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          <div className="px-6 py-4 border-b border-[#CCCCCC]">
            <h3
              className="text-[#333333]"
              style={{ fontSize: "16px", fontWeight: 600 }}
            >
              Recent History
            </h3>
          </div>

          {historyLoading ? (
            <div className="flex items-center justify-center py-10">
              <div className="w-6 h-6 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : weekHistory.length === 0 ? (
            <div
              className="px-6 py-10 text-center text-[#999999]"
              style={{ fontSize: "14px" }}
            >
              No history yet. Start filling in your weekly planning!
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-[#F5F5F5]">
                  <th
                    className="text-left px-6 py-3 text-[#333333]"
                    style={{ fontSize: "13px", fontWeight: 600 }}
                  >
                    Week
                  </th>
                  <th
                    className="text-left px-6 py-3 text-[#333333]"
                    style={{ fontSize: "13px", fontWeight: 600 }}
                  >
                    Period
                  </th>
                  <th
                    className="text-center px-6 py-3 text-[#333333]"
                    style={{ fontSize: "13px", fontWeight: 600 }}
                  >
                    On-Site
                  </th>
                  <th
                    className="text-center px-6 py-3 text-[#333333]"
                    style={{ fontSize: "13px", fontWeight: 600 }}
                  >
                    WFH
                  </th>
                  <th
                    className="text-center px-6 py-3 text-[#333333]"
                    style={{ fontSize: "13px", fontWeight: 600 }}
                  >
                    Leave / Other
                  </th>
                </tr>
              </thead>
              <tbody>
                {weekHistory
                  .slice()
                  .reverse()
                  .map((row, i) => (
                    <tr
                      key={row.label}
                      className={i % 2 === 1 ? "bg-[#F9F9F9]" : ""}
                    >
                      <td
                        className="px-6 py-3 text-[#333333]"
                        style={{ fontSize: "13px", fontWeight: 600 }}
                      >
                        {row.label}
                      </td>
                      <td
                        className="px-6 py-3 text-[#999999]"
                        style={{ fontSize: "13px" }}
                      >
                        {row.range}
                      </td>
                      <td className="px-6 py-3 text-center">
                        <StatusBadge status="On-Site" />
                        <span className="ml-1" style={{ fontSize: "12px" }}>
                          {row.onSite}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-center">
                        <StatusBadge status="Work From Home" />
                        <span className="ml-1" style={{ fontSize: "12px" }}>
                          {row.wfh}
                        </span>
                      </td>
                      <td
                        className="px-6 py-3 text-center text-[#999999]"
                        style={{ fontSize: "13px" }}
                      >
                        {row.leave}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

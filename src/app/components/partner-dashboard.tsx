import { Header } from "./header";
import { usePartnerDashboard } from "@/lib/hooks";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const DONUT_COLORS = ["#FFE600", "#1565C0"];

export function PartnerDashboard() {
  const { data, loading } = usePartnerDashboard();

  if (loading) {
    return (
      <>
        <Header title="Partner Dashboard" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  const weeklyTrends = data?.weeklyTrends ?? [];
  const leaveDistribution = data?.leaveDistribution ?? [];
  const totalPlannings = data?.totalPlannings ?? 0;

  const totalOnSite = weeklyTrends.reduce((s, w) => s + w.onSite, 0);
  const totalWfh = weeklyTrends.reduce((s, w) => s + w.wfh, 0);
  const grandTotal = totalOnSite + totalWfh;
  const donutData =
    grandTotal > 0
      ? [
          {
            name: "On-Site",
            value: Math.round((totalOnSite / grandTotal) * 100),
          },
          { name: "WFH", value: Math.round((totalWfh / grandTotal) * 100) },
        ]
      : [
          { name: "On-Site", value: 50 },
          { name: "WFH", value: 50 },
        ];

  return (
    <>
      <Header title="Partner Dashboard" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        {/* Summary Banner */}
        <div
          className="bg-[#F5F5F5] rounded-[6px] p-4 mb-6 flex items-center gap-6"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          <div>
            <div className="text-[#999999]" style={{ fontSize: "12px" }}>
              Total Planning Entries (Last 12 Weeks)
            </div>
            <div
              className="text-[#333333]"
              style={{ fontSize: "24px", fontWeight: 700 }}
            >
              {totalPlannings.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[#999999]" style={{ fontSize: "12px" }}>
              On-Site Days
            </div>
            <div
              className="text-[#333333]"
              style={{ fontSize: "24px", fontWeight: 700 }}
            >
              {totalOnSite.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[#999999]" style={{ fontSize: "12px" }}>
              WFH Days
            </div>
            <div
              className="text-[#333333]"
              style={{ fontSize: "24px", fontWeight: 700 }}
            >
              {totalWfh.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Top Charts */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Weekly Trend */}
          <div
            className="bg-white rounded-[6px] p-6 border border-[#CCCCCC]"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <h3
              className="text-[#333333] mb-4"
              style={{ fontSize: "16px", fontWeight: 600 }}
            >
              On-Site vs WFH Trend
            </h3>
            <div className="h-[260px]">
              {weeklyTrends.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
                    <XAxis
                      dataKey="week"
                      tick={{ fontSize: 11, fill: "#999" }}
                    />
                    <YAxis tick={{ fontSize: 12, fill: "#999" }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="onSite"
                      name="On-Site"
                      stroke="#FFE600"
                      strokeWidth={2.5}
                      dot={{ fill: "#FFE600" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="wfh"
                      name="WFH"
                      stroke="#1565C0"
                      strokeWidth={2}
                      dot={{ fill: "#1565C0" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="leave"
                      name="Leave"
                      stroke="#E65100"
                      strokeWidth={2}
                      dot={{ fill: "#E65100" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[#CCCCCC]">
                  No data yet
                </div>
              )}
            </div>
          </div>

          {/* Donut */}
          <div
            className="bg-white rounded-[6px] p-6 border border-[#CCCCCC]"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <h3
              className="text-[#333333] mb-4"
              style={{ fontSize: "16px", fontWeight: 600 }}
            >
              WFH vs On-Site Ratio (Last 12 Weeks)
            </h3>
            <div className="h-[260px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                  >
                    {donutData.map((_, i) => (
                      <Cell key={i} fill={DONUT_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Leave Distribution */}
        {leaveDistribution.length > 0 && (
          <div
            className="bg-white rounded-[6px] p-6 border border-[#CCCCCC]"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <h3
              className="text-[#333333] mb-4"
              style={{ fontSize: "16px", fontWeight: 600 }}
            >
              Leave Distribution by Type
            </h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leaveDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEE" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: "#999" }} />
                  <YAxis
                    type="category"
                    dataKey="type"
                    width={120}
                    tick={{ fontSize: 12, fill: "#333" }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" fill="#FFE600" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

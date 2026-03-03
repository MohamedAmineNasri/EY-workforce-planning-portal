import { useState, useEffect, useCallback } from "react";
import { Header } from "./header";
import {
  PrimaryButton,
  SecondaryButton,
  SelectField,
  FilterBar,
} from "./ui-components";
import { Download } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";
import { getISOWeek } from "@/lib/hooks";

interface ReportRow {
  userId: string;
  name: string;
  missionName: string | null;
  weekNum: number;
  weekYear: number;
  onSite: number;
  wfh: number;
  leave: number;
  total: number;
}

export function ReportsPage() {
  const { getToken } = useAuth();
  const current = getISOWeek();
  const [weekNum, setWeekNum] = useState(current.weekNum);
  const [weekYear, setWeekYear] = useState(current.weekYear);
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [missionFilter, setMissionFilter] = useState("All");

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(
        `/api/reports/export?weekNum=${weekNum}&weekYear=${weekYear}&format=json`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );
      if (res.ok) setRows(await res.json());
    } catch (err) {
      console.error("Failed to fetch report:", err);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekNum, weekYear]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const missions = [
    "All",
    ...new Set(rows.map((r) => r.missionName).filter(Boolean) as string[]),
  ];
  const filtered =
    missionFilter === "All"
      ? rows
      : rows.filter((r) => r.missionName === missionFilter);

  const handleCsvDownload = async () => {
    const token = await getToken();
    const url = `/api/reports/export?weekNum=${weekNum}&weekYear=${weekYear}&format=csv`;
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `report-w${weekNum}-${weekYear}.csv`;
    a.click();
  };

  const totalOnSite = filtered.reduce((s, r) => s + r.onSite, 0);
  const totalWfh = filtered.reduce((s, r) => s + r.wfh, 0);
  const totalLeave = filtered.reduce((s, r) => s + r.leave, 0);
  const submissionRate =
    filtered.length > 0
      ? Math.round(
          (filtered.filter((r) => r.total > 0).length / filtered.length) * 100,
        )
      : 0;

  return (
    <>
      <Header title="Reports" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <FilterBar>
            <SelectField
              label="Week"
              value={String(weekNum)}
              onChange={(v) => setWeekNum(Number(v))}
              options={Array.from({ length: 10 }, (_, i) => {
                const w = current.weekNum - 9 + i;
                const wn = w > 0 ? w : w + 52;
                return { value: String(wn), label: `Week ${wn}` };
              })}
            />
            <SelectField
              label="Mission"
              value={missionFilter}
              onChange={setMissionFilter}
              options={missions.map((m) => ({ value: m, label: m }))}
            />
          </FilterBar>
          <div className="flex gap-3">
            <SecondaryButton onClick={fetchReport}>Refresh</SecondaryButton>
            <PrimaryButton onClick={handleCsvDownload}>
              <span className="flex items-center gap-2">
                <Download size={14} /> Export CSV
              </span>
            </PrimaryButton>
          </div>
        </div>

        {/* Summary Row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Employees", value: filtered.length },
            { label: "On-Site Days", value: totalOnSite },
            { label: "WFH Days", value: totalWfh },
            { label: "Leave / Other Days", value: totalLeave },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#F5F5F5] rounded-[6px] p-4 text-center"
            >
              <div className="text-[#999999] mb-1" style={{ fontSize: "12px" }}>
                {item.label}
              </div>
              <div
                className="text-[#333333]"
                style={{ fontSize: "24px", fontWeight: 700 }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* Report Table */}
        <div
          className="bg-white rounded-[6px] border border-[#CCCCCC]"
          style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-[#F5F5F5]">
                  {[
                    "Employee",
                    "Mission",
                    "Week",
                    "On-Site",
                    "WFH",
                    "Leave",
                    "Total",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-6 py-3 text-[#333333]"
                      style={{ fontSize: "13px", fontWeight: 600 }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-[#999999]"
                      style={{ fontSize: "14px" }}
                    >
                      No report data for this week.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, i) => (
                    <tr
                      key={`${row.userId}-${i}`}
                      className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 ${i % 2 === 1 ? "bg-[#F9F9F9]" : ""}`}
                    >
                      <td
                        className="px-6 py-3 text-[#333333]"
                        style={{ fontSize: "13px", fontWeight: 500 }}
                      >
                        {row.name}
                      </td>
                      <td className="px-6 py-3">
                        {row.missionName ? (
                          <span
                            className="px-2 py-0.5 bg-[#EEEEEE] text-[#333] rounded-[3px]"
                            style={{ fontSize: "12px" }}
                          >
                            {row.missionName}
                          </span>
                        ) : (
                          <span className="text-[#CCCCCC]">—</span>
                        )}
                      </td>
                      <td
                        className="px-6 py-3 text-[#999999]"
                        style={{ fontSize: "13px" }}
                      >
                        W{row.weekNum}
                      </td>
                      <td
                        className="px-6 py-3 text-[#333333]"
                        style={{ fontSize: "13px" }}
                      >
                        {row.onSite}
                      </td>
                      <td
                        className="px-6 py-3 text-[#333333]"
                        style={{ fontSize: "13px" }}
                      >
                        {row.wfh}
                      </td>
                      <td
                        className="px-6 py-3 text-[#333333]"
                        style={{ fontSize: "13px" }}
                      >
                        {row.leave}
                      </td>
                      <td
                        className="px-6 py-3 text-[#333333]"
                        style={{ fontSize: "14px", fontWeight: 600 }}
                      >
                        {row.total}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

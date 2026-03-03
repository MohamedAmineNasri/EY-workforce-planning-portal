import { useMemo, useState } from "react";
import { Header } from "./header";
import { SelectField, FilterBar, StatusBadge } from "./ui-components";
import { useMyHistory } from "@/lib/hooks";

export function HistoryPage() {
  const { entries, loading } = useMyHistory(12);
  const [filter, setFilter] = useState("All");

  const statusOptions = useMemo(() => {
    const names = [...new Set(entries.map((e) => e.status.name))];
    return [
      { value: "All", label: "All Statuses" },
      ...names.map((n) => ({ value: n, label: n })),
    ];
  }, [entries]);

  const filtered =
    filter === "All"
      ? entries
      : entries.filter((e) => e.status.name === filter);

  return (
    <>
      <Header title="History" />
      <div className="flex-1 p-8 bg-white overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <p className="text-[#999999]" style={{ fontSize: "14px" }}>
            Your attendance log (last 12 weeks)
          </p>
          <FilterBar>
            <SelectField
              label="Status"
              value={filter}
              onChange={setFilter}
              options={statusOptions}
            />
          </FilterBar>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div
            className="bg-white rounded-[6px] border border-[#CCCCCC]"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <table className="w-full">
              <thead>
                <tr className="bg-[#F5F5F5]">
                  {["Date", "Day", "Week", "Status", "Mission"].map((h) => (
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
                      colSpan={5}
                      className="px-6 py-10 text-center text-[#999999]"
                      style={{ fontSize: "14px" }}
                    >
                      No entries found. Start planning your week!
                    </td>
                  </tr>
                ) : (
                  filtered.map((entry, i) => {
                    const d = new Date(entry.date);
                    const dateStr = d.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                    const dayStr = d.toLocaleDateString("en-US", {
                      weekday: "short",
                    });
                    return (
                      <tr
                        key={entry.id}
                        className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 ${i % 2 === 1 ? "bg-[#F9F9F9]" : ""}`}
                      >
                        <td
                          className="px-6 py-3 text-[#333333]"
                          style={{ fontSize: "13px", fontWeight: 500 }}
                        >
                          {dateStr}
                        </td>
                        <td
                          className="px-6 py-3 text-[#999999]"
                          style={{ fontSize: "13px" }}
                        >
                          {dayStr}
                        </td>
                        <td
                          className="px-6 py-3 text-[#999999]"
                          style={{ fontSize: "13px" }}
                        >
                          W{entry.weekNum}
                        </td>
                        <td className="px-6 py-3">
                          <StatusBadge
                            status={entry.status.name}
                            color={entry.status.color}
                          />
                        </td>
                        <td
                          className="px-6 py-3 text-[#999999]"
                          style={{ fontSize: "13px" }}
                        >
                          {entry.user.mission?.name ?? "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

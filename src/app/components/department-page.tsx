import { useState } from "react";
import { Header } from "./header";
import { WeeklyGrid } from "./weekly-grid";
import { WeekPicker, Avatar, MissionTag, SelectField } from "./ui-components";
import {
  getISOWeek,
  formatWeekRange,
  useAllUsers,
  useMissions,
} from "@/lib/hooks";
import { useApi } from "@/lib/api";

export function DepartmentPage() {
  const current = getISOWeek();
  const [weekNum, setWeekNum] = useState(current.weekNum);
  const [weekYear, setWeekYear] = useState(current.weekYear);
  const [tab, setTab] = useState<"grid" | "people" | "pending">("grid");

  const { users, loading: usersLoading, refetch: refetchUsers } = useAllUsers();
  const { missions, loading: missionsLoading } = useMissions();
  const api = useApi();
  const [savingId, setSavingId] = useState<string | null>(null);

  const verifiedUsers = users.filter((u) => u.verified);
  const pendingUsers = users.filter((u) => !u.verified);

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

  const handleMissionChange = async (userId: string, newMissionId: string) => {
    setSavingId(userId);
    try {
      await api.patch(`/users/${userId}`, { missionId: newMissionId || null });
      await refetchUsers();
    } catch (err) {
      console.error("Failed to update mission:", err);
    } finally {
      setSavingId(null);
    }
  };

  const handleApprove = async (userId: string) => {
    setSavingId(userId);
    try {
      await api.patch(`/users/${userId}`, { verified: true });
      await refetchUsers();
    } catch (err) {
      console.error("Failed to approve user:", err);
    } finally {
      setSavingId(null);
    }
  };

  const missionOptions = [
    { value: "", label: "— No Mission —" },
    ...missions.map((m) => ({ value: m.id, label: m.name })),
  ];

  return (
    <>
      <Header title="Department Overview" />
      <div className="flex-1 p-4 sm:p-8 bg-white overflow-y-auto">
        {/* Tab bar */}
        <div className="flex items-center gap-1 mb-6 border-b border-[#EEEEEE]">
          {(["grid", "people", "pending"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-[4px] transition-colors cursor-pointer flex items-center gap-2 ${
                tab === t
                  ? "border-b-2 border-[#FFE600] text-[#333333]"
                  : "text-[#999999] hover:text-[#333333]"
              }`}
            >
              {t === "grid"
                ? "Planning Grid"
                : t === "people"
                  ? "Team Members"
                  : "Pending Approvals"}
              {t === "pending" && pendingUsers.length > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {pendingUsers.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === "grid" && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <p className="text-[#999999]" style={{ fontSize: "14px" }}>
                Manage your team's weekly attendance. Click on cells to edit
                status.
              </p>
              <WeekPicker
                week={weekNum}
                range={formatWeekRange(weekNum, weekYear)}
                onPrev={goBack}
                onNext={goNext}
              />
            </div>
            <WeeklyGrid weekNum={weekNum} weekYear={weekYear} isManager />
          </>
        )}

        {tab === "people" && (
          <div
            className="bg-white rounded-[6px] border border-[#CCCCCC]"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <div className="px-6 py-4 border-b border-[#CCCCCC] flex items-center justify-between">
              <h3
                className="text-[#333333]"
                style={{ fontSize: "16px", fontWeight: 600 }}
              >
                Team Members
              </h3>
              <span className="text-[#999999]" style={{ fontSize: "13px" }}>
                {verifiedUsers.length} member
                {verifiedUsers.length !== 1 ? "s" : ""}
              </span>
            </div>

            {usersLoading || missionsLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-[#F5F5F5]">
                      {["Member", "Email", "Role", "Mission"].map((h) => (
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
                    {verifiedUsers.map((user, i) => (
                      <tr
                        key={user.id}
                        className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 transition-colors ${
                          i % 2 === 1 ? "bg-[#F9F9F9]" : ""
                        }`}
                      >
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar
                              initials={user.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                              size={32}
                            />
                            <span
                              className="text-[#333333]"
                              style={{ fontSize: "14px", fontWeight: 500 }}
                            >
                              {user.name}
                            </span>
                          </div>
                        </td>
                        <td
                          className="px-6 py-3 text-[#999999]"
                          style={{ fontSize: "13px" }}
                        >
                          {user.email}
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className="bg-[#FFE600] text-[#333333] px-2 py-0.5 rounded-[4px]"
                            style={{ fontSize: "11px", fontWeight: 600 }}
                          >
                            {user.role.charAt(0) +
                              user.role.slice(1).toLowerCase()}
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          {savingId === user.id ? (
                            <div
                              className="flex items-center gap-2 text-[#999999]"
                              style={{ fontSize: "13px" }}
                            >
                              <div className="w-3 h-3 border-2 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
                              Saving…
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <SelectField
                                value={user.missionId ?? ""}
                                onChange={(v) =>
                                  handleMissionChange(user.id, v)
                                }
                                options={missionOptions}
                              />
                              {user.mission && (
                                <MissionTag mission={user.mission.name} />
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── Pending Approvals Tab ─────────────────────────────────────────── */}
        {tab === "pending" && (
          <div
            className="bg-white rounded-[6px] border border-[#CCCCCC]"
            style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
          >
            <div className="px-6 py-4 border-b border-[#CCCCCC] flex items-center justify-between">
              <h3
                className="text-[#333333]"
                style={{ fontSize: "16px", fontWeight: 600 }}
              >
                Pending Approvals
              </h3>
              <span className="text-[#999999]" style={{ fontSize: "13px" }}>
                {pendingUsers.length} user{pendingUsers.length !== 1 ? "s" : ""}{" "}
                awaiting approval
              </span>
            </div>

            {usersLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : pendingUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-[#999999]">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="mb-3"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                  <polyline points="16 11 18 13 22 9" />
                </svg>
                <p style={{ fontSize: "14px" }}>No users pending approval</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-[#F5F5F5]">
                      {["User", "Email", "Joined", "Action"].map((h) => (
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
                    {pendingUsers.map((user, i) => (
                      <tr
                        key={user.id}
                        className={`border-b border-[#EEEEEE] ${
                          i % 2 === 1 ? "bg-[#F9F9F9]" : ""
                        }`}
                      >
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar
                              initials={user.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()}
                              size={32}
                            />
                            <span
                              className="text-[#333333]"
                              style={{ fontSize: "14px", fontWeight: 500 }}
                            >
                              {user.name}
                            </span>
                          </div>
                        </td>
                        <td
                          className="px-6 py-3 text-[#999999]"
                          style={{ fontSize: "13px" }}
                        >
                          {user.email}
                        </td>
                        <td
                          className="px-6 py-3 text-[#999999]"
                          style={{ fontSize: "13px" }}
                        >
                          First login
                        </td>
                        <td className="px-6 py-3">
                          {savingId === user.id ? (
                            <div
                              className="flex items-center gap-2 text-[#999999]"
                              style={{ fontSize: "13px" }}
                            >
                              <div className="w-3 h-3 border-2 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
                              Approving…
                            </div>
                          ) : (
                            <button
                              onClick={() => handleApprove(user.id)}
                              className="bg-[#FFE600] text-[#1A1A1A] px-4 py-1.5 rounded-[4px] hover:bg-[#E6CF00] transition-colors cursor-pointer"
                              style={{ fontSize: "13px", fontWeight: 600 }}
                            >
                              Approve Access
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

import { useState, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Avatar,
  StatusBadge,
  MissionTag,
  StatusDropdown,
  SelectField,
  FilterBar,
} from "./ui-components";
import {
  usePlanning,
  useStatuses,
  useWeekLock,
  useAllUsers,
  useSubmitPlanning,
  useDeletePlanning,
  getWeekDates,
  type PlanningEntry,
  type UserRecord,
} from "@/lib/hooks";
import { useCurrentUser } from "@/lib/user-context";
import { Lock, Unlock, Plus } from "lucide-react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
type Day = (typeof DAYS)[number];

interface DayCell {
  planningId?: string;
  statusId?: string;
  statusName?: string;
  statusColor?: string;
}

interface RowData {
  userId: string;
  name: string;
  initials: string;
  role: string;
  mission: string | null;
  days: Partial<Record<Day, DayCell>>;
}

interface CurrentUserFallback {
  id: string;
  name: string;
  role: string;
  mission: string | null;
}

function buildGrid(
  plannings: PlanningEntry[],
  users: UserRecord[],
  weekNum: number,
  weekYear: number,
  currentUserId: string,
  isManager: boolean,
  currentUserFallback?: CurrentUserFallback,
): RowData[] {
  const weekDates = getWeekDates(weekNum, weekYear);
  const dateToDay: Record<string, Day> = {};
  weekDates.forEach((d, i) => {
    dateToDay[d.toISOString().split("T")[0]] = DAYS[i];
  });

  const initials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const cellMap = new Map<string, Partial<Record<Day, DayCell>>>();
  for (const p of plannings) {
    const day = dateToDay[p.date.split("T")[0]];
    if (!day) continue;
    if (!cellMap.has(p.userId)) cellMap.set(p.userId, {});
    cellMap.get(p.userId)![day] = {
      planningId: p.id,
      statusId: p.status.id,
      statusName: p.status.name,
      statusColor: p.status.color,
    };
  }

  if (isManager) {
    return users
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((u) => ({
        userId: u.id,
        name: u.name,
        initials: initials(u.name),
        role: u.role,
        mission: u.mission?.name ?? null,
        days: cellMap.get(u.id) ?? {},
      }));
  }

  // Engineer — only own row
  const selfPlannings = plannings.filter((p) => p.userId === currentUserId);
  const userInfo = selfPlannings[0]?.user;
  const displayName = userInfo?.name ?? currentUserFallback?.name ?? "Me";
  const displayRole = userInfo?.role ?? currentUserFallback?.role ?? "ENGINEER";
  const displayMission =
    userInfo?.mission?.name ?? currentUserFallback?.mission ?? null;
  return [
    {
      userId: currentUserId,
      name: displayName,
      initials: initials(displayName),
      role: displayRole,
      mission: displayMission,
      days: cellMap.get(currentUserId) ?? {},
    },
  ];
}

export function WeeklyGrid({
  weekNum,
  weekYear,
  isManager = false,
}: {
  weekNum: number;
  weekYear: number;
  isManager?: boolean;
}) {
  const { dbUser, loading: userLoading } = useCurrentUser();
  const {
    data: plannings,
    loading: planningLoading,
    refetch: refetchPlannings,
  } = usePlanning(weekNum, weekYear);
  const { statuses, loading: statusLoading } = useStatuses();
  const {
    locked,
    setLock,
    loading: lockLoading,
  } = useWeekLock(weekNum, weekYear);
  const { users, loading: usersLoading } = useAllUsers();
  const submitPlanning = useSubmitPlanning();
  const deletePlanning = useDeletePlanning();

  const [editingCell, setEditingCell] = useState<{
    userId: string;
    day: Day;
  } | null>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [savingCell, setSavingCell] = useState<{
    userId: string;
    day: Day;
  } | null>(null);
  const [missionFilter, setMissionFilter] = useState("All");

  const rows = useMemo(() => {
    if (!dbUser) return [];
    return buildGrid(
      plannings,
      users,
      weekNum,
      weekYear,
      dbUser.id,
      isManager,
      {
        id: dbUser.id,
        name: dbUser.name,
        role: dbUser.role,
        mission: dbUser.mission?.name ?? null,
      },
    );
  }, [plannings, users, weekNum, weekYear, dbUser, isManager]);

  const missions = useMemo(
    () => [
      "All",
      ...new Set(rows.map((r) => r.mission).filter(Boolean) as string[]),
    ],
    [rows],
  );

  const filtered =
    missionFilter === "All"
      ? rows
      : rows.filter((r) => r.mission === missionFilter);
  const weekDates = useMemo(
    () => getWeekDates(weekNum, weekYear),
    [weekNum, weekYear],
  );

  const handleStatusChange = useCallback(
    async (userId: string, day: Day, statusId: string, planningId?: string) => {
      setSavingCell({ userId, day });
      setEditingCell(null);
      try {
        if (!statusId) {
          if (planningId) await deletePlanning(planningId);
        } else {
          const dayIndex = DAYS.indexOf(day);
          await submitPlanning(
            isManager ? userId : null,
            weekDates[dayIndex],
            statusId,
          );
        }
        await refetchPlannings();
      } catch (err) {
        console.error("Failed to save status:", err);
      } finally {
        setSavingCell(null);
      }
    },
    [weekDates, isManager, submitPlanning, deletePlanning, refetchPlannings],
  );

  const canEdit = (userId: string) =>
    !locked && (isManager || userId === dbUser?.id);
  const loading =
    planningLoading ||
    statusLoading ||
    userLoading ||
    (isManager && usersLoading);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className="bg-white rounded-[6px] border border-[#CCCCCC]"
      style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#CCCCCC] flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <h3
            className="text-[#333333]"
            style={{ fontSize: "16px", fontWeight: 600 }}
          >
            {isManager ? "Department Planning" : "My Weekly Planning"}
          </h3>
          {locked ? (
            <span
              className="flex items-center gap-1 text-[#B71C1C] bg-[#FFEBEE] px-2 py-0.5 rounded-[4px]"
              style={{ fontSize: "12px", fontWeight: 600 }}
            >
              <Lock size={12} /> Week Locked
            </span>
          ) : (
            <span
              className="flex items-center gap-1 text-[#2E7D32] bg-[#E8F5E9] px-2 py-0.5 rounded-[4px]"
              style={{ fontSize: "12px", fontWeight: 600 }}
            >
              <Unlock size={12} /> Open for editing
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isManager && !lockLoading && (
            <button
              onClick={() => setLock(!locked)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-[4px] border cursor-pointer transition-colors ${
                locked
                  ? "border-[#2E7D32] text-[#2E7D32] hover:bg-[#E8F5E9]"
                  : "border-[#B71C1C] text-[#B71C1C] hover:bg-[#FFEBEE]"
              }`}
              style={{ fontSize: "13px", fontWeight: 600 }}
            >
              {locked ? <Unlock size={14} /> : <Lock size={14} />}
              {locked ? "Unlock Week" : "Lock Week"}
            </button>
          )}
          <FilterBar>
            <SelectField
              label="Mission"
              value={missionFilter}
              onChange={setMissionFilter}
              options={missions.map((m) => ({ value: m, label: m }))}
            />
          </FilterBar>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#F5F5F5]">
              <th
                className="text-left px-6 py-3 text-[#333333] min-w-[200px]"
                style={{ fontSize: "13px", fontWeight: 600 }}
              >
                Employee
              </th>
              <th
                className="text-left px-4 py-3 text-[#333333] min-w-[120px]"
                style={{ fontSize: "13px", fontWeight: 600 }}
              >
                Mission
              </th>
              {DAYS.map((d, i) => (
                <th
                  key={d}
                  className="text-center px-4 py-3 text-[#333333] min-w-[140px]"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  <div>{d}</div>
                  <div
                    className="text-[#999999] font-normal"
                    style={{ fontSize: "11px" }}
                  >
                    {weekDates[i].toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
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
                  No data for this week yet.
                </td>
              </tr>
            ) : (
              filtered.map((row, i) => (
                <tr
                  key={row.userId}
                  className={`border-b border-[#EEEEEE] hover:bg-[#FFF3B0]/40 transition-colors ${i % 2 === 1 ? "bg-[#F9F9F9]" : ""}`}
                >
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar initials={row.initials} />
                      <div>
                        <div
                          className="text-[#333333]"
                          style={{ fontSize: "14px", fontWeight: 600 }}
                        >
                          {row.name}
                        </div>
                        <span
                          className="text-[#999999]"
                          style={{ fontSize: "11px" }}
                        >
                          {row.role.charAt(0) + row.role.slice(1).toLowerCase()}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {row.mission ? (
                      <MissionTag mission={row.mission} />
                    ) : (
                      <span className="text-[#CCCCCC]">—</span>
                    )}
                  </td>

                  {DAYS.map((day) => {
                    const cell = row.days[day];
                    const isEditing =
                      editingCell?.userId === row.userId &&
                      editingCell?.day === day;
                    const isSaving =
                      savingCell?.userId === row.userId &&
                      savingCell?.day === day;
                    const editable = canEdit(row.userId);

                    return (
                      <td key={day} className="px-2 py-2 text-center">
                        <div
                          className={[
                            "flex items-center justify-center min-h-[40px] rounded-[4px] transition-colors",
                            editable && !isSaving
                              ? "cursor-pointer hover:bg-[#FFF9C4]"
                              : "",
                            isEditing ? "bg-[#FFF9C4]" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          onClick={(e) => {
                            if (!editable || isSaving) return;
                            if (isEditing) {
                              setEditingCell(null);
                              setAnchorRect(null);
                            } else {
                              setAnchorRect(
                                (
                                  e.currentTarget as HTMLElement
                                ).getBoundingClientRect(),
                              );
                              setEditingCell({ userId: row.userId, day });
                            }
                          }}
                          title={
                            locked
                              ? "Week is locked"
                              : editable
                                ? "Click to set status"
                                : undefined
                          }
                        >
                          {isSaving ? (
                            <div className="w-4 h-4 border-2 border-[#FFE600] border-t-transparent rounded-full animate-spin" />
                          ) : cell?.statusName ? (
                            <StatusBadge
                              status={cell.statusName}
                              color={cell.statusColor}
                            />
                          ) : editable ? (
                            <span
                              className="flex items-center gap-1 text-[#BBBBBB] select-none"
                              style={{ fontSize: "12px" }}
                            >
                              <Plus size={14} strokeWidth={2} />
                              <span>Add</span>
                            </span>
                          ) : (
                            <span
                              className="text-[#EEEEEE]"
                              style={{ fontSize: "18px" }}
                            >
                              —
                            </span>
                          )}
                        </div>

                        {isEditing &&
                          anchorRect &&
                          createPortal(
                            <div
                              style={{
                                position: "fixed",
                                top: anchorRect.bottom + 4,
                                left: anchorRect.left + anchorRect.width / 2,
                                transform: "translateX(-50%)",
                                zIndex: 9999,
                              }}
                            >
                              <StatusDropdown
                                currentStatusId={cell?.statusId}
                                statuses={statuses}
                                onChange={(statusId) =>
                                  handleStatusChange(
                                    row.userId,
                                    day,
                                    statusId,
                                    cell?.planningId,
                                  )
                                }
                                onClose={() => {
                                  setEditingCell(null);
                                  setAnchorRect(null);
                                }}
                              />
                            </div>,
                            document.body,
                          )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

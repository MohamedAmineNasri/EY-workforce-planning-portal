import { useAuth } from "@clerk/clerk-react";
import { useState, useEffect, useCallback } from "react";

// ── ISO Week Helpers ──────────────────────────────────────────────────────────
export function getISOWeek(date = new Date()): {
  weekNum: number;
  weekYear: number;
} {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return { weekNum, weekYear: d.getUTCFullYear() };
}

export function getWeekDates(weekNum: number, weekYear: number): Date[] {
  const jan4 = new Date(Date.UTC(weekYear, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const weekStart = new Date(jan4);
  weekStart.setUTCDate(jan4.getUTCDate() - jan4Day + 1 + (weekNum - 1) * 7);
  return [0, 1, 2, 3, 4].map((i) => {
    const d = new Date(weekStart);
    d.setUTCDate(d.getUTCDate() + i);
    return d;
  });
}

export function formatWeekRange(weekNum: number, weekYear: number): string {
  const dates = getWeekDates(weekNum, weekYear);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(dates[0])} – ${fmt(dates[4])}, ${weekYear}`;
}

// ── Shared Types ──────────────────────────────────────────────────────────────
export interface StatusItem {
  id: string;
  name: string;
  color: string;
  isSystem: boolean;
  isActive: boolean;
}

export interface MissionRecord {
  id: string;
  name: string;
}

export interface PlanningEntry {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    mission: MissionRecord | null;
  };
  status: StatusItem;
  date: string; // ISO string
  weekNum: number;
  weekYear: number;
  isLocked: boolean;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: "ENGINEER" | "MANAGER" | "PARTNER";
  verified: boolean;
  missionId: string | null;
  mission: MissionRecord | null;
}

export interface ManagerDashboardData {
  date: string;
  totalUsers: number;
  onSite: number;
  wfh: number;
  onLeave: Array<{ user: { id: string; name: string }; status: string }>;
  missingCount: number;
  missing: Array<{ id: string; name: string; mission: MissionRecord | null }>;
  planningsToday: PlanningEntry[];
}

export interface PartnerDashboardData {
  weeklyTrends: Array<{
    week: string;
    onSite: number;
    wfh: number;
    leave: number;
  }>;
  leaveDistribution: Array<{ type: string; count: number }>;
  totalPlannings: number;
}

// ── Raw fetch helper (avoids api-hook stability issues in effects) ─────────────
async function apiFetch<T>(
  getToken: () => Promise<string | null>,
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = await getToken();
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message ?? "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ── Hooks ─────────────────────────────────────────────────────────────────────

/** Fetch planning entries for a given week. Server scopes to own user for ENGINEER. */
export function usePlanning(weekNum: number, weekYear: number) {
  const { getToken } = useAuth();
  const [data, setData] = useState<PlanningEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<PlanningEntry[]>(
        getToken,
        "GET",
        `/planning?weekNum=${weekNum}&weekYear=${weekYear}`,
      );
      setData(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekNum, weekYear]);

  useEffect(() => {
    refetch();
  }, [refetch]);
  return { data, loading, error, refetch };
}

/** Submit or update a day's planning entry. */
export function useSubmitPlanning() {
  const { getToken } = useAuth();
  return useCallback(
    (userId: string | null, date: Date, statusId: string) => {
      const path = userId ? "/planning/manager" : "/planning";
      const body = userId
        ? { userId, date: date.toISOString(), statusId }
        : { date: date.toISOString(), statusId };
      return apiFetch(getToken, "POST", path, body);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
}

/** Delete a planning entry by id. */
export function useDeletePlanning() {
  const { getToken } = useAuth();
  return useCallback(
    (planningId: string) =>
      apiFetch(getToken, "DELETE", `/planning/${planningId}`),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
}

/** Fetch all active statuses. */
export function useStatuses() {
  const { getToken } = useAuth();
  const [statuses, setStatuses] = useState<StatusItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<StatusItem[]>(getToken, "GET", "/statuses")
      .then(setStatuses)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { statuses, loading };
}

/** Check if a week is locked. */
export function useWeekLock(weekNum: number, weekYear: number) {
  const { getToken } = useAuth();
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    const res = await apiFetch<{ locked: boolean }>(
      getToken,
      "GET",
      `/weeks/lock?weekNum=${weekNum}&weekYear=${weekYear}`,
    ).catch(() => ({ locked: false }));
    setLocked(res.locked);
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekNum, weekYear]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const setLock = useCallback(
    async (lock: boolean) => {
      await apiFetch(getToken, "POST", "/weeks/lock", {
        weekNum,
        weekYear,
        locked: lock,
      });
      setLocked(lock);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weekNum, weekYear],
  );

  return { locked, loading, setLock, refetch };
}

/** Fetch all users (403 for non-managers, returns [] safely). */
export function useAllUsers() {
  const { getToken } = useAuth();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(() => {
    setLoading(true);
    return apiFetch<UserRecord[]>(getToken, "GET", "/users")
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);
  return { users, loading, refetch };
}

/** Fetch all missions (available to any authenticated user). */
export function useMissions() {
  const { getToken } = useAuth();
  const [missions, setMissions] = useState<MissionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(() => {
    setLoading(true);
    return apiFetch<MissionRecord[]>(getToken, "GET", "/missions")
      .then(setMissions)
      .catch(() => setMissions([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);
  return { missions, loading, refetch };
}

/** Fetch manager dashboard data. */
export function useManagerDashboard() {
  const { getToken } = useAuth();
  const [data, setData] = useState<ManagerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(() => {
    setLoading(true);
    return apiFetch<ManagerDashboardData>(getToken, "GET", "/dashboard/manager")
      .then(setData)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);
  return { data, loading, error, refetch };
}

/** Fetch partner dashboard data. */
export function usePartnerDashboard() {
  const { getToken } = useAuth();
  const [data, setData] = useState<PartnerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<PartnerDashboardData>(getToken, "GET", "/dashboard/partner")
      .then(setData)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading };
}

/** Fetch own planning history across recent weeks. */
export function useMyHistory(weeksBack = 6) {
  const { getToken } = useAuth();
  const [entries, setEntries] = useState<PlanningEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const current = getISOWeek();
    const params: Array<{ weekNum: number; weekYear: number }> = [];
    for (let i = 0; i < weeksBack; i++) {
      let wn = current.weekNum - i;
      let wy = current.weekYear;
      if (wn <= 0) {
        wn += 52;
        wy -= 1;
      }
      params.push({ weekNum: wn, weekYear: wy });
    }
    getToken()
      .then((token) =>
        Promise.all(
          params.map(({ weekNum, weekYear }) =>
            fetch(`/api/planning?weekNum=${weekNum}&weekYear=${weekYear}`, {
              headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
              .then((r) => (r.ok ? r.json() : []))
              .catch(() => []),
          ),
        ),
      )
      .then((results: PlanningEntry[][]) => {
        const all = (results as PlanningEntry[][]).flat();
        all.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        );
        setEntries(all);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { entries, loading };
}

/** Fetch all statuses (including inactive) for management. */
export function useAllStatuses() {
  const { getToken } = useAuth();
  const [statuses, setStatuses] = useState<StatusItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(() => {
    setLoading(true);
    return apiFetch<StatusItem[]>(getToken, "GET", "/statuses?all=true")
      .then(setStatuses)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);
  return { statuses, loading, refetch };
}

/** Build a stable export URL query string for CSV download. */
export function buildExportUrl(
  weekNum: number,
  weekYear: number,
  userId?: string,
): string {
  const params = new URLSearchParams({
    weekNum: String(weekNum),
    weekYear: String(weekYear),
    format: "csv",
  });
  if (userId) params.set("userId", userId);
  return `/api/reports/export?${params}`;
}

/** Group planning entries by ISO week, returning per-week summary stats. */
export function groupByWeek(entries: PlanningEntry[]): Array<{
  weekNum: number;
  weekYear: number;
  label: string;
  range: string;
  onSite: number;
  wfh: number;
  leave: number;
}> {
  const map = new Map<string, ReturnType<typeof groupByWeek>[number]>();
  for (const e of entries) {
    const key = `${e.weekYear}-${String(e.weekNum).padStart(2, "0")}`;
    if (!map.has(key)) {
      map.set(key, {
        weekNum: e.weekNum,
        weekYear: e.weekYear,
        label: `Week ${e.weekNum}`,
        range: formatWeekRange(e.weekNum, e.weekYear),
        onSite: 0,
        wfh: 0,
        leave: 0,
      });
    }
    const row = map.get(key)!;
    if (e.status.name === "On-Site") row.onSite++;
    else if (e.status.name === "Work From Home") row.wfh++;
    else row.leave++;
  }
  return Array.from(map.values()).sort(
    (a, b) => a.weekYear * 100 + a.weekNum - (b.weekYear * 100 + b.weekNum),
  );
}

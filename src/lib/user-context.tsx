import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useApi } from "@/lib/api";

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Mission {
  id: string;
  name: string;
}

export interface DBUser {
  id: string;
  clerkId: string;
  name: string;
  email: string;
  role: "ENGINEER" | "MANAGER" | "PARTNER";
  verified: boolean;
  missionId: string | null;
  mission: Mission | null;
  createdAt: string;
}

interface UserContextValue {
  dbUser: DBUser | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// ── Context ───────────────────────────────────────────────────────────────────
const UserContext = createContext<UserContextValue>({
  dbUser: null,
  loading: true,
  error: null,
  refetch: async () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const api = useApi();

  const [dbUser, setDbUser] = useState<DBUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncAndFetch = async () => {
    if (!isSignedIn || !clerkUser) {
      setDbUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Ensure user exists in DB (creates if first login)
      await api.post("/auth/sync", {});
      // Fetch full profile
      const user = await api.get<DBUser>("/users/me");
      setDbUser(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncAndFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn, clerkUser?.id]);

  return (
    <UserContext.Provider
      value={{ dbUser, loading, error, refetch: syncAndFetch }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(UserContext);
}

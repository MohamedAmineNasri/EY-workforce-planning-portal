import { useAuth } from "@clerk/clerk-react";
import { useMemo } from "react";

type Method = "GET" | "POST" | "PATCH" | "DELETE";

async function request<T>(
  getToken: () => Promise<string | null>,
  method: Method,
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
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      (error as { message?: string }).message ?? "Request failed",
    );
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** React hook that returns a stable typed API client with Clerk auth attached. */
export function useApi() {
  const { getToken } = useAuth();
  return useMemo(
    () => ({
      get: <T>(path: string) => request<T>(getToken, "GET", path),
      post: <T>(path: string, body: unknown) =>
        request<T>(getToken, "POST", path, body),
      patch: <T>(path: string, body: unknown) =>
        request<T>(getToken, "PATCH", path, body),
      delete: <T>(path: string) => request<T>(getToken, "DELETE", path),
    }),
    [getToken],
  );
}

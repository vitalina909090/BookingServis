import { useAuthStore } from "@/features/auth/store";
import { ApiError, type ProblemBody } from "./apiError";

const ARRAY_PARAMS = new Set(["types", "amenities", "tags"]);

function normalizeArrayParams(path: string): string {
  const q = path.indexOf("?");
  if (q === -1) return path;

  const base = path.slice(0, q);
  const source = new URLSearchParams(path.slice(q + 1));
  const result = new URLSearchParams();

  source.forEach((value, rawKey) => {
    const key = rawKey.replace(/\[\]$/, "");

    if (ARRAY_PARAMS.has(key.toLowerCase())) {
      value
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
        .forEach((v) => result.append(key, v));
    } else {
      result.append(key, value);
    }
  });

  const qs = result.toString();
  return qs ? `${base}?${qs}` : base;
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;

  const headers = new Headers(init.headers);
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(normalizeArrayParams(path), { ...init, headers });

  if (!response.ok) {
    const body: ProblemBody = await response.json().catch(() => ({}));

    if (response.status === 401 && token) {
      useAuthStore.getState().logout();
    }

    throw new ApiError(response.status, body.title ?? "Error", body.errors);
  }

  if (response.status === 204) return undefined as T;

  return (await response.json()) as T;
}
import type { AppConfig } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function apiFetch(path: string, init: RequestInit = {}) {
  return fetch(`${API_URL}${path}`, { ...init });
}

export async function fetchConfig(): Promise<AppConfig> {
  try {
    const res = await apiFetch("/api/config");
    const data = await res.json().catch(() => null);
    if (data?.ok) return { aiEnabled: Boolean(data.aiEnabled) };
  } catch {
    // server offline — assume AI is off
  }
  return { aiEnabled: false };
}

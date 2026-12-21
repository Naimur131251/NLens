import type { AppConfig, SessionUser } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// All API calls send cookies so the Better Auth session works cross-port
// (client :3000 -> server :5000). Guest checks work without a session too.
export async function apiFetch(path: string, init: RequestInit = {}) {
  return fetch(`${API_URL}${path}`, { credentials: "include", ...init });
}

export async function fetchConfig(): Promise<AppConfig> {
  try {
    const res = await apiFetch("/api/config");
    const data = await res.json().catch(() => null);
    if (data?.ok) return { demoMode: Boolean(data.demoMode), googleEnabled: Boolean(data.googleEnabled), aiEnabled: Boolean(data.aiEnabled) };
  } catch {
    // server offline — assume demo, no Google
  }
  return { demoMode: true, googleEnabled: false };
}

export async function fetchSessionUser(): Promise<SessionUser | null> {
  try {
    const res = await apiFetch("/api/auth/get-session");
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return data?.user ?? null;
  } catch {
    return null;
  }
}

export async function authPost(path: string, body: Record<string, unknown>) {
  const res = await apiFetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  return { res, data };
}

export function authErrorMessage(data: unknown, lang: "en" | "bn"): string {
  const message =
    data && typeof data === "object" && "message" in data
      ? String((data as { message?: unknown }).message || "")
      : "";
  if (/already exists|already registered/i.test(message)) {
    return lang === "bn"
      ? "এই email দিয়ে আগেই account আছে। Login করো।"
      : "An account with this email already exists. Please log in.";
  }
  if (/invalid email or password|invalid credentials/i.test(message)) {
    return lang === "bn" ? "Email বা password ভুল।" : "Invalid email or password.";
  }
  if (/password.*(short|at least|minimum)/i.test(message)) {
    return lang === "bn"
      ? "Password কমপক্ষে ৮ অক্ষরের হতে হবে।"
      : "Password must be at least 8 characters.";
  }
  if (message) return message;
  return lang === "bn"
    ? "কিছু একটা সমস্যা হয়েছে। Server 5000 port-এ চলছে কিনা দেখো।"
    : "Something went wrong. Make sure the server is running on port 5000.";
}

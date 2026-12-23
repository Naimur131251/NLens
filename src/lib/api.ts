import type { AppConfig } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Free hosting sleeps when idle: the first request can fail (network error
// or a 502/503/504 from the host proxy) while the server wakes up. Every
// NLens API call is a safe, repeatable check/generation, so we retry once
// automatically after a short wait instead of dead-ending the visitor.
// Pages can listen for "nlens-server-waking" to show a waking-up message.
const ATTEMPT_TIMEOUT_MS = 90_000;
const RETRY_WAIT_MS = 4_000;

function announceWaking() {
  try {
    window.dispatchEvent(new CustomEvent("nlens-server-waking"));
  } catch {
    // non-browser context — nothing to announce to
  }
}

async function attempt(path: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
  try {
    return await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  try {
    const res = await attempt(path, init);
    if (![502, 503, 504].includes(res.status)) return res;
    // Host proxy answered while the server is still waking — retry once.
    announceWaking();
  } catch {
    // Network error / timeout — likely a cold start. Retry once.
    announceWaking();
  }
  await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS));
  return attempt(path, init);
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

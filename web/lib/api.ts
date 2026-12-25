import { ApiError, createClient } from '@upskill/shared';
import type { KeyValueStore } from '@upskill/shared';

/** Browser storage, wrapped in the shared async interface. */
export const browserStore: KeyValueStore = {
  get: async (k) => { try { return typeof window === 'undefined' ? null : localStorage.getItem(k); } catch { return null; } },
  set: async (k, v) => { try { if (typeof window !== 'undefined') localStorage.setItem(k, v); } catch { /* storage full or blocked */ } },
  del: async (k) => { try { if (typeof window !== 'undefined') localStorage.removeItem(k); } catch { /* ignore */ } },
};

export const client = createClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? '/api',
  store: browserStore,
});
export { ApiError };
export const {
  load: loadSession, getSession, subscribe: subscribeSession, login, logout,
  listJobs, saveJob, deleteJob, listHackathons, saveHackathon, deleteHackathon, adminStats, adminUsers,
} = client;

/** Admin-only: creates a new user account without switching the current admin session. */
export async function adminCreateUser(name: string, email: string, password: string) {
  const token = client.getSession()?.accessToken;
  if (!token) throw new ApiError(401, 'Not signed in');
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? '/api';
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
  });
  const data = (await res.json().catch(() => null)) as { error?: string; user?: { id: string; email: string; name: string; createdAt: string } } | null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Couldn’t create account', data);
  return data!.user!;
}

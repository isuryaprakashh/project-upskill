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
  load: loadSession, getSession, subscribe: subscribeSession, register, login, logout,
  listJobs, saveJob, deleteJob, listHackathons, saveHackathon, deleteHackathon, adminStats, adminUsers,
} = client;

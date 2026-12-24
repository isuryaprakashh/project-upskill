import type { NextRequest } from 'next/server';
import { authenticateRequest, isAdmin } from '@/lib/server/auth';
import { getServerConfig } from '@/lib/server/config';
import { handleError, json, optionsResponse } from '@/lib/server/http';
import { getStore } from '@/lib/server/store';

export const runtime = 'nodejs';

export function OPTIONS(req: NextRequest) {
  return optionsResponse(req);
}

export async function GET(req: NextRequest) {
  try {
    const cfg = getServerConfig();
    const store = await getStore();
    const auth = await authenticateRequest(req, store, cfg);
    if ('error' in auth) return json({ error: auth.error }, auth.status, req);
    if (!isAdmin(auth.user, cfg)) return json({ error: 'Admins only' }, 403, req);

    const users = await store.userSummaries(5000);
    const now = Date.now();
    const DAY = 86400000;
    const since = (iso: string | null, days: number) => !!iso && now - Date.parse(iso) < days * DAY;
    const signups: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const date = new Date(now - i * DAY).toISOString().slice(0, 10);
      signups.push({ date, count: users.filter((u) => u.createdAt.slice(0, 10) === date).length });
    }
    return json({
      totals: {
        users: users.length,
        newThisWeek: users.filter((u) => since(u.createdAt, 7)).length,
        activeThisWeek: users.filter((u) => since(u.progressUpdatedAt, 7)).length,
        activeToday: users.filter((u) => since(u.progressUpdatedAt, 1)).length,
        sessionsDone: users.reduce((n, u) => n + u.done, 0),
        problemsSolved: users.reduce((n, u) => n + u.solved, 0),
        jobsTracked: users.reduce((n, u) => n + u.jobs, 0),
      },
      signups,
    }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

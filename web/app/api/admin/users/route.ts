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
    return json({ users: await store.userSummaries(500) }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

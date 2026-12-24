import type { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getServerConfig } from '@/lib/server/config';
import { handleError, json, optionsResponse, parseBody } from '@/lib/server/http';
import { saveProgressSchema } from '@/lib/server/schemas';
import { getStore } from '@/lib/server/store';
import { emptyProgress } from '@/lib/server/types';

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
    const p = await store.getProgress(auth.user.id);
    return json({ version: p.version, data: p.data, updatedAt: p.updatedAt }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const cfg = getServerConfig();
    const store = await getStore();
    const auth = await authenticateRequest(req, store, cfg);
    if ('error' in auth) return json({ error: auth.error }, auth.status, req);
    const body = saveProgressSchema.parse(await parseBody(req));
    const current = await store.getProgress(auth.user.id);
    const data = { ...body.data, tasks: body.data.tasks ?? current.data.tasks ?? emptyProgress().tasks };
    const saved = await store.saveProgress(auth.user.id, data, body.version);
    if (!saved) {
      const cur = await store.getProgress(auth.user.id);
      return json({ error: 'Out of date', version: cur.version, data: cur.data, updatedAt: cur.updatedAt }, 409, req);
    }
    return json({ version: saved.version, updatedAt: saved.updatedAt }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

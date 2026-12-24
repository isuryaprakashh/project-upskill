import type { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getServerConfig } from '@/lib/server/config';
import { handleError, json, optionsResponse, parseBody } from '@/lib/server/http';
import { jobSchema } from '@/lib/server/schemas';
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
    return json({ jobs: await store.listJobs(auth.user.id) }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

export async function POST(req: NextRequest) {
  try {
    const cfg = getServerConfig();
    const store = await getStore();
    const auth = await authenticateRequest(req, store, cfg);
    if ('error' in auth) return json({ error: auth.error }, auth.status, req);
    const job = await store.createJob(auth.user.id, jobSchema.parse(await parseBody(req)));
    return json({ job }, 201, req);
  } catch (err) {
    return handleError(err, req);
  }
}

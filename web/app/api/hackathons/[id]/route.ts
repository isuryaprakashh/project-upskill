import type { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getServerConfig } from '@/lib/server/config';
import { handleError, json, noContent, optionsResponse, parseBody } from '@/lib/server/http';
import { hackathonSchema } from '@/lib/server/schemas';
import { getStore } from '@/lib/server/store';

export const runtime = 'nodejs';

export function OPTIONS(req: NextRequest) {
  return optionsResponse(req);
}

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const cfg = getServerConfig();
    const store = await getStore();
    const auth = await authenticateRequest(req, store, cfg);
    if ('error' in auth) return json({ error: auth.error }, auth.status, req);
    const hackathon = await store.updateHackathon(auth.user.id, id, hackathonSchema.parse(await parseBody(req)));
    if (!hackathon) return json({ error: 'Hackathon not found' }, 404, req);
    return json({ hackathon }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const cfg = getServerConfig();
    const store = await getStore();
    const auth = await authenticateRequest(req, store, cfg);
    if ('error' in auth) return json({ error: auth.error }, auth.status, req);
    if (!(await store.deleteHackathon(auth.user.id, id))) return json({ error: 'Hackathon not found' }, 404, req);
    return noContent(req);
  } catch (err) {
    return handleError(err, req);
  }
}

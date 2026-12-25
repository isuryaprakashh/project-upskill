import type { NextRequest } from 'next/server';
import { authenticateRequest, hashPassword, isAdmin, publicUser } from '@/lib/server/auth';
import { getServerConfig } from '@/lib/server/config';
import { checkAuthRateLimit, handleError, json, optionsResponse, parseBody } from '@/lib/server/http';
import { registerSchema } from '@/lib/server/schemas';
import { getStore } from '@/lib/server/store';

export const runtime = 'nodejs';

export function OPTIONS(req: NextRequest) {
  return optionsResponse(req);
}

/** Admin-only: public self-registration is disabled. */
export async function POST(req: NextRequest) {
  const limited = checkAuthRateLimit(req);
  if (limited) return limited;
  try {
    const cfg = getServerConfig();
    const store = await getStore();
    const auth = await authenticateRequest(req, store, cfg);
    if ('error' in auth) return json({ error: auth.error }, auth.status, req);
    if (!isAdmin(auth.user, cfg)) return json({ error: 'Only admins can create accounts' }, 403, req);

    const body = registerSchema.parse(await parseBody(req));
    const user = await store.createUser({
      email: body.email,
      name: body.name,
      passwordHash: await hashPassword(body.password),
      tokenVersion: 0,
      createdAt: new Date().toISOString(),
    });
    if (!user) return json({ error: 'An account with that email already exists' }, 409, req);
    return json({ user: publicUser(user, cfg) }, 201, req);
  } catch (err) {
    return handleError(err, req);
  }
}

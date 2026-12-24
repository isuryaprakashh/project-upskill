import type { NextRequest } from 'next/server';
import { issueTokens, publicUser, verifyToken } from '@/lib/server/auth';
import { getServerConfig } from '@/lib/server/config';
import { checkAuthRateLimit, handleError, json, optionsResponse, parseBody } from '@/lib/server/http';
import { refreshSchema } from '@/lib/server/schemas';
import { getStore } from '@/lib/server/store';

export const runtime = 'nodejs';

export function OPTIONS(req: NextRequest) {
  return optionsResponse(req);
}

export async function POST(req: NextRequest) {
  const limited = checkAuthRateLimit(req);
  if (limited) return limited;
  try {
    const cfg = getServerConfig();
    const store = await getStore();
    const { refreshToken } = refreshSchema.parse(await parseBody(req));
    const payload = verifyToken(refreshToken, 'refresh', cfg);
    const user = payload ? await store.findUserById(payload.sub) : null;
    if (!payload || !user || user.tokenVersion !== payload.ver) {
      return json({ error: 'Please sign in again' }, 401, req);
    }
    return json({ user: publicUser(user, cfg), ...issueTokens(user, cfg) }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

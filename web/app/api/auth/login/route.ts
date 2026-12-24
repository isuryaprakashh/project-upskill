import type { NextRequest } from 'next/server';
import { checkPassword, issueTokens, publicUser } from '@/lib/server/auth';
import { getServerConfig } from '@/lib/server/config';
import { checkAuthRateLimit, handleError, json, optionsResponse, parseBody } from '@/lib/server/http';
import { loginSchema } from '@/lib/server/schemas';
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
    const body = loginSchema.parse(await parseBody(req));
    const user = await store.findUserByEmail(body.email);
    if (!user || !(await checkPassword(body.password, user.passwordHash))) {
      return json({ error: 'Wrong email or password' }, 401, req);
    }
    return json({ user: publicUser(user, cfg), ...issueTokens(user, cfg) }, 200, req);
  } catch (err) {
    return handleError(err, req);
  }
}

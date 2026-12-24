import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextRequest } from 'next/server';
import type { ServerConfig } from './config';
import type { Store, User } from './types';

export interface TokenPayload {
  sub: string;
  typ: 'access' | 'refresh';
  ver: number;
}

export const hashPassword = (plain: string) => bcrypt.hash(plain, 10);
export const checkPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);

export function issueTokens(user: User, cfg: ServerConfig) {
  const base = { sub: user.id, ver: user.tokenVersion };
  return {
    accessToken: jwt.sign({ ...base, typ: 'access' }, cfg.accessSecret, { expiresIn: cfg.accessTtlSeconds }),
    refreshToken: jwt.sign({ ...base, typ: 'refresh' }, cfg.refreshSecret, { expiresIn: cfg.refreshTtlSeconds }),
    expiresIn: cfg.accessTtlSeconds,
  };
}

export function verifyToken(token: string, typ: 'access' | 'refresh', cfg: ServerConfig): TokenPayload | null {
  try {
    const p = jwt.verify(token, typ === 'access' ? cfg.accessSecret : cfg.refreshSecret) as TokenPayload;
    return p.typ === typ ? p : null;
  } catch {
    return null;
  }
}

export const isAdmin = (u: User, cfg: ServerConfig) => cfg.adminEmails.includes(u.email.toLowerCase());
export const publicUser = (u: User, cfg: ServerConfig) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  createdAt: u.createdAt,
  isAdmin: isAdmin(u, cfg),
});

export async function authenticateRequest(req: NextRequest, store: Store, cfg: ServerConfig): Promise<{ user: User } | { status: number; error: string }> {
  const header = req.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const payload = token ? verifyToken(token, 'access', cfg) : null;
  if (!payload) return { status: 401, error: 'Not signed in' };
  const user = await store.findUserById(payload.sub);
  if (!user || user.tokenVersion !== payload.ver) return { status: 401, error: 'Session expired' };
  return { user };
}

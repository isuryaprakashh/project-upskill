import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { getServerConfig } from './config';

const WINDOW_MS = 15 * 60 * 1000;
const LIMIT = 30;
const g = globalThis as typeof globalThis & { __upskillRateMap?: Map<string, { count: number; resetAt: number }> };
const rateMap = (g.__upskillRateMap ??= new Map());

export function corsHeaders(req?: NextRequest): Record<string, string> {
  const origins = (() => {
    try { return getServerConfig().corsOrigins; } catch { return ['*']; }
  })();
  const reqOrigin = req?.headers.get('origin') ?? '';
  let allow = origins.includes('*') ? '*' : '';
  if (!allow && reqOrigin && origins.includes(reqOrigin)) allow = reqOrigin;
  const h: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  if (allow) h['Access-Control-Allow-Origin'] = allow;
  return h;
}

export function optionsResponse(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}

export function json(data: unknown, status = 200, req?: NextRequest) {
  return NextResponse.json(data, { status, headers: corsHeaders(req) });
}

export function noContent(req?: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}

export function checkAuthRateLimit(req: NextRequest): NextResponse | null {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return null;
  }
  entry.count += 1;
  if (entry.count > LIMIT) {
    return json({ error: 'Too many attempts. Try again in a few minutes.' }, 429, req);
  }
  return null;
}

export async function parseBody(req: NextRequest): Promise<unknown> {
  const text = await req.text();
  if (text.length > 1_048_576) {
    throw Object.assign(new Error('Request too large'), { status: 413 });
  }
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  }
}

export function handleError(err: unknown, req?: NextRequest) {
  if (err instanceof ZodError) {
    const first = err.issues[0];
    return json({ error: first ? `${first.path.join('.') || 'body'}: ${first.message}` : 'Invalid request' }, 400, req);
  }
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const status = (err as { status: number }).status;
    const message = (err as { message?: string }).message ?? 'Invalid request';
    return json({ error: message }, status, req);
  }
  console.error(err);
  return json({ error: 'Something went wrong on our side' }, 500, req);
}

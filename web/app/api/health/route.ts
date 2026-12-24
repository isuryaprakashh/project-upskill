import type { NextRequest } from 'next/server';
import { json, optionsResponse } from '@/lib/server/http';

export const runtime = 'nodejs';

export function OPTIONS(req: NextRequest) {
  return optionsResponse(req);
}

export function GET(req: NextRequest) {
  return json({ ok: true }, 200, req);
}

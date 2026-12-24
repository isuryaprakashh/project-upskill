'use client';

import { getSession } from './api';

const mem = new Map<string, unknown>();
const inflight = new Map<string, Promise<unknown>>();

function scopedKey(key: string) {
  const uid = getSession()?.user.id ?? 'anon';
  return `upskill-cache:${uid}:${key}`;
}

export function readCache<T>(key: string): T | null {
  const k = scopedKey(key);
  if (mem.has(k)) return mem.get(k) as T;
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as T;
    mem.set(k, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, value: T): void {
  const k = scopedKey(key);
  mem.set(k, value);
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(k, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
}

/**
 * Fetches once per key when multiple callers mount at the same time,
 * updates the local cache, and returns the fresh value.
 */
export function fetchCached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const k = scopedKey(key);
  const existing = inflight.get(k);
  if (existing) return existing as Promise<T>;
  const p = fetcher()
    .then((data) => {
      writeCache(key, data);
      return data;
    })
    .finally(() => {
      inflight.delete(k);
    });
  inflight.set(k, p);
  return p;
}

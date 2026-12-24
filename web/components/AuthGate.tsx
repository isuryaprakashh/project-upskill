'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { getSession, loadSession, subscribeSession } from '@/lib/api';
import { startProgress } from '@/lib/progress';
import { Shell } from './Shell';

const AUTH_PATHS = new Set(['/login', '/register']);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(subscribeSession, getSession, () => null);
  const [booted, setBooted] = useState(false);
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const isAuthPage = AUTH_PATHS.has(pathname);
  const userId = session?.user.id ?? null;

  useEffect(() => {
    void loadSession().finally(() => setBooted(true));
  }, []);

  useEffect(() => {
    if (!booted || !userId) return;
    void startProgress();
  }, [booted, userId]);

  useEffect(() => {
    if (!booted) return;
    if (!session && !isAuthPage) {
      router.replace('/login');
    } else if (session && isAuthPage) {
      router.replace('/');
    }
  }, [booted, session, isAuthPage, router]);

  if (!booted) {
    return <div className="authwrap"><p className="muted">Loading…</p></div>;
  }

  if (isAuthPage) {
    if (session) return <div className="authwrap"><p className="muted">Loading…</p></div>;
    return <>{children}</>;
  }

  if (!session) {
    return <div className="authwrap"><p className="muted">Redirecting to sign in…</p></div>;
  }

  return <Shell>{children}</Shell>;
}

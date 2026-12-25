'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { getSession, loadSession, subscribeSession, listJobs } from '@/lib/api';
import { fetchCached } from '@/lib/cache';
import { startProgress } from '@/lib/progress';
import { Shell } from './Shell';

const AUTH_PATHS = new Set(['/login']);

function AuthSkeleton() {
  return (
    <div className="auth-shell" role="status" aria-busy="true" aria-label="Loading">
      <div className="auth-frame">
        <div className="auth-visual">
          <div className="auth-showcase" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="skel" style={{ height: 32, width: '78%' }} />
            <div className="skel" style={{ height: 54, width: '100%' }} />
            <div className="skel" style={{ height: 54, width: '100%' }} />
            <div className="skel" style={{ height: 54, width: '100%' }} />
            <div className="skel" style={{ height: 54, width: '100%' }} />
          </div>
        </div>
        <div className="auth-pane">
          <div className="auth-form-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="skel" style={{ width: 46, height: 46, borderRadius: 14 }} />
              <div className="skel" style={{ width: 220, height: 28 }} />
              <div className="skel" style={{ width: 170, height: 16 }} />
            </div>
            <div className="skel" style={{ height: 62, width: '100%' }} />
            <div className="skel" style={{ height: 62, width: '100%' }} />
            <div className="skel" style={{ height: 46, width: '100%', marginTop: 4 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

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
    // Warm Career jobs cache when idle so navigating to Career feels instant.
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => { void fetchCached('jobs', listJobs).catch(() => {}); });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(() => { void fetchCached('jobs', listJobs).catch(() => {}); }, 1500);
    return () => clearTimeout(t);
  }, [booted, userId]);

  useEffect(() => {
    if (!booted) return;
    if (!session && !isAuthPage) {
      router.replace('/login');
    } else if (session && isAuthPage) {
      router.replace('/');
    }
  }, [booted, session, isAuthPage, router]);

  if (!booted) return <AuthSkeleton />;

  if (isAuthPage) {
    if (session) return <AuthSkeleton />;
    return <>{children}</>;
  }

  if (!session) return <AuthSkeleton />;

  return <Shell>{children}</Shell>;
}

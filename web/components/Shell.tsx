'use client';

import { ARTICLES, currentStreak, trackProgress } from '@upskill/shared';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getSession } from '@/lib/api';
import { useProgress, useSyncStatus } from '@/lib/progress';
import { Icon, ICONS, Toast } from './ui';

const NAV: [string, string, string][] = [
  ['/', 'To-do', ICONS.today],
  ['/career', 'Career', ICONS.career],
  ['/notepad', 'Notepad', 'M4 5a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM14 3v5h5M8 13h8M8 17h5'],
  ['/admin', 'Admin', 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z'],
];

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.getAttribute('data-theme') === 'dark');
  }, []);
  const flip = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('upskill-theme', next); } catch { /* ignore */ }
    setDark(!dark);
  };
  return { dark, flip };
}

export function Shell({ children }: { children: ReactNode }) {
  const p = useProgress();
  const sync = useSyncStatus();
  const { dark, flip } = useTheme();
  const pathname = usePathname() ?? '/';
  const full = pathname.startsWith('/s/') || pathname.startsWith('/a/');
  const streak = currentStreak(p);
  const user = getSession()?.user;

  useEffect(() => {
    document.body.classList.toggle('full', full);
    return () => document.body.classList.remove('full');
  }, [full]);

  const nav = NAV.filter(([to]) => to !== '/admin' || !!user?.isAdmin);
  const links = nav.map(([to, label, icon]) => {
    const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
    return (
      <Link key={to} href={to} className={'navb' + (active ? ' on' : '')} style={{ textDecoration: 'none' }}>
        <Icon d={icon} /><span>{label}</span>
      </Link>
    );
  });
  const syncText = sync === 'saved' ? 'All changes saved' : sync === 'syncing' ? 'Saving…' : 'Offline. Saved on this device';

  return (
    <div>
      <aside className="side" aria-label="Main">
        <div className="brand"><span className="logo" aria-hidden="true">U</span>Project Upskill</div>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace">{links}</nav>
        <div className="foot">
          <Link href="/library/account" className="acct" style={{ textDecoration: 'none' }}>
            <span className="avatar" aria-hidden="true">{(user?.name ?? '?').slice(0, 1).toUpperCase()}</span>
            <span><b>{user?.name}</b><span>Account and settings</span></span>
          </Link>
          <button className="btn s w" style={{ marginBottom: 12 }} onClick={flip}><Icon d={dark ? ICONS.sun : ICONS.moon} />{dark ? 'Light mode' : 'Dark mode'}</button>
          <div>{trackProgress(p, 'sd').done} of {ARTICLES.length} articles read</div>
          <div>{streak}-day streak</div>
          <div className="sync" aria-live="polite">{syncText}</div>
        </div>
      </aside>
      <header className="topbar">
        <div className="in">
          <div className="brand"><span className="logo" aria-hidden="true">U</span>Project Upskill</div>
          <div className="row" style={{ gap: 6 }}>
            <span className={'badge' + (streak ? ' t-speak' : '')}>{streak}-day streak</span>
            <button className="btn g" style={{ minHeight: 44, minWidth: 44, padding: 0 }} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={flip}><Icon d={dark ? ICONS.sun : ICONS.moon} /></button>
            <Link href="/library/account" className="avatar" aria-label="Account and settings" style={{ textDecoration: 'none' }}>{(user?.name ?? '?').slice(0, 1).toUpperCase()}</Link>
          </div>
        </div>
      </header>
      <main className="main">{children}</main>
      {!full && <nav className="bnav" aria-label="Main"><div className="in">{links}</div></nav>}
      <Toast />
    </div>
  );
}

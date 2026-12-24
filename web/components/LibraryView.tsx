'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon, Sheet, toast } from '@/components/ui';
import { getSession, logout } from '@/lib/api';
import { resetProgress, retrySync, useSyncStatus } from '@/lib/progress';

export function LibraryView({ page }: { page?: string }) {
  const sync = useSyncStatus();
  const router = useRouter();
  const user = getSession()?.user;
  const [confirming, setConfirming] = useState(false);
  const [resetting, setResetting] = useState(false);
  const back = <Link className="back" href="/progress" style={{ textDecoration: 'none' }}>{'←'} Progress</Link>;

  useEffect(() => {
    if (page === 'reading') router.replace('/tracks?t=sd');
    else if (page === 'notes') router.replace('/progress#notes');
  }, [page, router]);

  if (page === 'reading' || page === 'notes') return null;

  if (page === 'how') {
    return (
      <>
        {back}<h1>How it works</h1><p className="sub">Four tracks, one small target a day, and revision so it sticks.</p>
        <div className="card"><table className="tbl"><thead><tr><th>When</th><th>What</th></tr></thead><tbody>
          <tr><td>Every day</td><td>One Vidya Bodha article (System Design), then its AWS service</td></tr>
          <tr><td>Mon, Thu</td><td>DSA in Java: a pattern and 1 to 3 problems</td></tr>
          <tr><td>Tue, Fri</td><td>Java + Backend: one lesson</td></tr>
          <tr><td>Wed, Sat, Sun</td><td>Python + AI/ML: one lesson</td></tr>
          <tr><td>Any day</td><td>Up to three quick revisions, if anything is due</td></tr>
        </tbody></table></div>
        <div className="card" style={{ marginTop: 12 }}>
          <ul className="what">
            <li><b>No backlog.</b> Miss a day and nothing piles up. Today always shows just the next article and the next session.</li>
            <li><b>Revision.</b> Everything you finish comes back after 1, 3, 7, 16, 35 and 70 days. “Shaky” brings it back tomorrow.</li>
            <li><b>Already know a topic?</b> Each Java and AI lesson starts with a quick check. Pass it and mark the lesson as known.</li>
            <li><b>Progress.</b> Rolling 7 and 28-day numbers plus weekly summaries, never a “behind schedule” count.</li>
          </ul>
        </div>
      </>
    );
  }

  if (page === 'account') {
    return (
      <>
        {back}<h1>Account</h1>
        <div className="card stack">
          <div><p className="muted" style={{ margin: 0 }}>Signed in as</p><p style={{ margin: 0, fontWeight: 600 }}>{user?.name}</p><p className="muted" style={{ margin: 0 }}>{user?.email}</p></div>
          <div className="row" style={{ justifyContent: 'space-between' }}><span>{sync === 'saved' ? 'All changes saved' : sync === 'syncing' ? 'Saving…' : 'Offline. Saved on this device.'}</span>{sync === 'offline' && <button className="btn s" onClick={() => void retrySync()}>Try again</button>}</div>
          <button className="btn s" onClick={async () => { await logout(); router.replace('/login'); }}>Sign out everywhere</button>
        </div>
        <div className="card stack" style={{ marginTop: 12 }}>
          <div>
            <h2 className="ch" style={{ margin: '0 0 4px' }}>Reset progress</h2>
            <p className="muted" style={{ margin: 0 }}>Start again from the first article and lesson. Clears finished articles and sessions, solved problems, notes, the revision queue, speaking log, XP and streak on all your devices. Your jobs and hackathons are kept.</p>
          </div>
          <button className="btn s" style={{ color: 'var(--bad)', alignSelf: 'flex-start' }} onClick={() => setConfirming(true)}>Reset progress…</button>
        </div>
        {confirming && (
          <Sheet title="Reset all progress?" onClose={() => setConfirming(false)}>
            <p style={{ margin: '0 0 16px' }}>This can’t be undone. Everything starts again from the beginning, today, on every device.</p>
            <div className="row">
              <button className="btn s" style={{ flex: 1 }} onClick={() => setConfirming(false)}>Cancel</button>
              <button className="btn p" style={{ flex: 1, background: 'var(--bad)' }} disabled={resetting} onClick={async () => {
                setResetting(true);
                await resetProgress();
                setResetting(false);
                setConfirming(false);
                toast('Progress reset. A fresh start today.');
                router.push('/');
              }}>{resetting ? 'Resetting…' : 'Reset progress'}</button>
            </div>
          </Sheet>
        )}
      </>
    );
  }

  const rows: [string, string, string, string, string][] = [
    ['how', 'How Project Upskill works', 'The daily rhythm in one page', 'M12 17v.01M12 13a2 2 0 1 0-2-2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'sd'],
    ['account', 'Account', user?.email ?? '', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', 'java'],
  ];
  return (
    <>
      <h1>Library</h1>
      <div className="card"><div className="list">{rows.map(([to, title, sub, icon, tone]) => (
        <Link className="li" key={to} href={`/library/${to}`}><span className={`tile t-${tone}`}><Icon d={icon} /></span><span className="mid"><span className="t">{title}</span><span className="s">{sub}</span></span><span className="chev">{'›'}</span></Link>
      ))}</div></div>
    </>
  );
}

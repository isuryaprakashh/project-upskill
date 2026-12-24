'use client';

import {
  activity, ARTICLES, articleById, currentStreak, describeKey, leetcode, niceDate, revise, sessionById, solvedProblems, today,
  TRACK, TRACK_IDS, trackProgress, weeklySummaries,
} from '@upskill/shared';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from '@/components/ui';
import { updateProgress, useProgress } from '@/lib/progress';

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export default function ProgressPage() {
  const p = useProgress();
  const t = today();
  const [tab, setTab] = useState<'overview' | 'solved' | 'revision' | 'notes'>('overview');

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash === 'solved' || hash === 'revision' || hash === 'notes') setTab(hash);
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [tab]);
  const r7 = activity(p, t - 6, t);
  const r28 = activity(p, t - 27, t);

  return (
    <>
      <div className="phead"><h1>Progress</h1><span className="meta">{currentStreak(p)}-day streak · {p.xp} XP</span></div>
      <div className="seg" role="tablist">
        {([['overview', 'Overview'], ['solved', 'Solved problems'], ['revision', 'Revision queue'], ['notes', 'Notes']] as const).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="stack">
          <div>
            <div className="sec-h"><h2>Rolling: last 7 days</h2><span className="muted">Last 28 days in brackets</span></div>
            <div className="kpi4">
              <div><b>{r7.activeDays}</b><span>active days ({r28.activeDays})</span></div>
              <div><b>{r7.articles}</b><span>articles read ({r28.articles})</span></div>
              <div><b>{r7.sessions}</b><span>sessions done ({r28.sessions})</span></div>
              <div><b>{r7.problems + r7.revisions}</b><span>problems and revisions ({r28.problems + r28.revisions})</span></div>
            </div>
          </div>
          <div className="card">
            <h2 className="ch">Tracks</h2>
            {TRACK_IDS.map((k) => {
              const pr = trackProgress(p, k);
              return (
                <Link className="tbar" key={k} href={`/tracks?t=${k}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <span>{TRACK[k].name}</span>
                  <span className="bar"><i className={`c-${k}`} style={{ width: `${pr.pct}%` }} /></span>
                  <span className="muted">{pr.done}/{pr.total}</span>
                </Link>
              );
            })}
            <p className="muted" style={{ margin: '8px 0 0' }}>No deadlines: the plan moves when you do, so you’re never “behind”.</p>
          </div>
          <div className="card">
            <h2 className="ch">Weekly summaries</h2>
            {weeklySummaries(p, 6).map((w) => {
              const empty = !w.activeDays && !w.articles && !w.sessions;
              return (
                <div className="wsum" key={w.from}>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <b>{w.current ? 'This week' : `Week of ${niceDate(w.from)}`}</b>
                    <span className="muted">{niceDate(w.from)} to {niceDate(w.to)}</span>
                  </div>
                  {empty ? <div className="line">A quiet week. That’s fine: nothing piled up.</div> : (
                    <div className="line">
                      <span><b>{w.articles}</b> article{w.articles === 1 ? '' : 's'} ({w.minutes} min)</span>
                      <span><b>{w.per.dsa}</b> DSA</span>
                      <span><b>{w.per.java}</b> Java</span>
                      <span><b>{w.per.ai}</b> AI</span>
                      <span><b>{w.problems}</b> solved</span>
                      <span><b>{w.revisions}</b> revised</span>
                      <span><b>{w.activeDays}</b>/7 days</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="card">
            <div className="list">
              <Link className="li" href="/library/how"><span className="mid"><span className="t">How Project Upskill works</span><span className="s">The daily rhythm, revision and the four tracks</span></span><span className="chev">›</span></Link>
              <Link className="li" href="/library/account"><span className="mid"><span className="t">Account and reset</span><span className="s">Sign out, sync status, start again</span></span><span className="chev">›</span></Link>
            </div>
          </div>
        </div>
      )}

      {tab === 'solved' && <Solved />}
      {tab === 'revision' && <Queue />}
      {tab === 'notes' && <Notes />}
    </>
  );
}

function Solved() {
  const p = useProgress();
  const t = today();
  const rows = solvedProblems(p).sort((a, b) => (b.solvedOn ?? -1) - (a.solvedOn ?? -1));
  const byLevel = (l: string) => rows.filter((r) => r.problem.level === l).length;
  if (!rows.length) return <div className="card empty">Problems you solve show up here, with the date and when each comes back for a re-solve.</div>;
  return (
    <div className="card">
      <p className="muted" style={{ margin: '0 0 10px' }}>{plural(rows.length, 'problem')}: {byLevel('Easy')} easy, {byLevel('Medium')} medium, {byLevel('Hard')} hard. What counts is that you can solve them again, so they come back in the revision queue.</p>
      <div style={{ overflowX: 'auto' }}>
        <table className="tbl">
          <thead><tr><th>Problem</th><th>Topic</th><th>Solved</th><th>Next re-solve</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td><span className={`lvl ${r.problem.level}`}>{r.problem.level[0]}</span> <a href={leetcode(r.problem.slug)} target="_blank" rel="noopener noreferrer">{r.problem.num}. {r.problem.title}</a></td>
                <td><Link href={`/s/${r.session.id}`}>{r.session.unit}</Link></td>
                <td>{r.solvedOn != null ? niceDate(r.solvedOn) : 'Before 2.0'}</td>
                <td>{r.rev ? (r.rev.due <= t ? 'Due now' : niceDate(r.rev.due)) : '·'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Queue() {
  const p = useProgress();
  const t = today();
  const items = Object.entries(p.rev ?? {}).filter(([k]) => p.done[k] || p.solved[k]).sort((a, b) => a[1].due - b[1].due);
  if (!items.length) return <div className="card empty">Anything you finish (articles, lessons, problems) lands here and comes back after 1, 3, 7, 16, 35 and 70 days.</div>;
  return (
    <div className="card">
      <p className="muted" style={{ margin: '0 0 6px' }}>Today shows at most three due items. You can revise anything early from here.</p>
      {items.map(([k, r]) => {
        const d = describeKey(k);
        if (!d) return null;
        return (
          <div className="revi" key={k}>
            <span className={`wl-dot c-${d.track}`} aria-hidden="true" />
            <span className="mid">
              <Link className="t" href={d.href}>{d.title}</Link>
              <span className="s">{d.sub} · {r.due <= t ? 'due now' : `back on ${niceDate(r.due)}`} · revised {r.n}×</span>
            </span>
            {d.external && <a className="btn s" href={d.external} target="_blank" rel="noopener noreferrer">Open ↗</a>}
            <button className="btn s" onClick={() => { updateProgress((cur) => revise(cur, k, true)); toast('Revised'); }}>Got it</button>
          </div>
        );
      })}
    </div>
  );
}

function Notes() {
  const p = useProgress();
  const keys = Object.keys(p.notes).filter((k) => (p.notes[k] ?? '').trim());
  const articles = keys.filter((k) => k.startsWith('vb:')).sort((a, b) => (articleById(a.slice(3))?.seq ?? 0) - (articleById(b.slice(3))?.seq ?? 0));
  const lessons = keys.filter((k) => sessionById(k));
  if (!keys.length) return <div className="card empty">Notes you write on articles and lessons show up here. Read them before interviews.</div>;
  return (
    <div className="stack">
      {articles.length > 0 && <>
        <div className="sec-h"><h2>Article notes · {articles.length} of {ARTICLES.length}</h2></div>
        <div className="grid g2">{articles.map((k) => { const a = articleById(k.slice(3))!; return (
          <Link className="card" key={k} href={`/a/${a.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <p className="muted" style={{ margin: '0 0 4px' }}>{a.seq}. {a.title}</p>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{p.notes[k]}</p>
          </Link>); })}</div>
      </>}
      {lessons.length > 0 && <>
        <div className="sec-h"><h2>Lesson notes</h2></div>
        <div className="grid g2">{lessons.map((k) => { const s = sessionById(k)!; return (
          <Link className="card" key={k} href={`/s/${s.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <p className="muted" style={{ margin: '0 0 4px' }}>{TRACK[s.track].name} · {s.title}</p>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{p.notes[k]}</p>
          </Link>); })}</div>
      </>}
    </div>
  );
}

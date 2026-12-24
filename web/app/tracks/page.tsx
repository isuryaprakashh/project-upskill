'use client';

import { ARTICLES, articleKey, content, nextArticle, nextSession, PATHS, sessionById, TIERS, TRACK, TRACK_IDS, trackProgress } from '@upskill/shared';
import type { SessionTrack, Tier, TrackId } from '@upskill/shared';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Icon } from '@/components/ui';
import { useProgress } from '@/lib/progress';

const ABOUT: Record<TrackId, string> = {
  sd: 'Every Vidya Bodha article, in the order you read them. One a day. Core first, and the rest stays here for whenever you want it.',
  java: 'Core Java to production Spring Boot, with the reason each pattern exists. Ends with a capstone service.',
  dsa: 'Patterns in Java, a few problems at a time: brute force, then optimized, then complexity. Solved problems come back for revision.',
  ai: 'Python to PyTorch, CNNs and deployment, built around your scene-classification paper. Skip what you already know with each lesson’s check.',
};

function TracksInner() {
  const p = useProgress();
  const params = useSearchParams();
  const router = useRouter();
  const rawTab = params.get('t');
  const tab = (TRACK_IDS.includes(rawTab as TrackId) ? rawTab : 'sd') as TrackId;
  const T = TRACK[tab];
  const pr = trackProgress(p, tab);

  return (
    <>
      <h1>Tracks</h1>
      <div className="seg" role="tablist">
        {TRACK_IDS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => router.replace(`/tracks?t=${t}`)}>
            {TRACK[t].name}
          </button>
        ))}
      </div>
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div><h2>{T.full}</h2><p className="muted" style={{ margin: '0 0 2px' }}>{T.days} · {pr.done} of {pr.total} done</p></div>
          <span className={`tile ink-${tab}`}><Icon d={T.icon} /></span>
        </div>
        <p style={{ margin: '6px 0 10px', color: 'var(--ink2)', maxWidth: '62ch' }}>{ABOUT[tab]}</p>
        <div className="bar"><i className={`c-${tab}`} style={{ width: `${pr.pct}%` }} /></div>
      </div>
      {tab === 'sd' ? <ArticleList /> : <SessionList track={tab} />}
    </>
  );
}

export default function TracksPage() {
  return (
    <Suspense fallback={<div className="card empty">Loading tracks…</div>}>
      <TracksInner />
    </Suspense>
  );
}

function ArticleList() {
  const p = useProgress();
  const [tier, setTier] = useState<Tier | 'All'>('All');
  const [by, setBy] = useState<'order' | 'path'>('order');
  const next = nextArticle(p);
  const shown = ARTICLES.filter((a) => tier === 'All' || a.tier === tier);
  const row = (a: (typeof ARTICLES)[number]) => {
    const read = !!p.done[articleKey(a)];
    return (
      <Link className="li" key={a.id} href={`/a/${a.id}`}>
        <span className="num">{a.seq}</span>
        <span className="mid"><span className={'t' + (read ? ' read' : '')}>{a.title}</span><span className="s">{a.minutes} min · {a.tier}{by === 'order' ? ` · ${PATHS.find((x) => x.id === a.path)?.title}` : ''}{p.notes[articleKey(a)] ? ' · note' : ''}</span></span>
        {read ? <span className="badge b-ok">Read</span> : a === next ? <span className="badge b-p">Next</span> : null}
        <span className="chev">›</span>
      </Link>
    );
  };
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 6 }}>
        <div className="chips" style={{ margin: 0 }}>
          {(['All', ...TIERS] as const).map((t) => <button key={t} className={tier === t ? 'on' : ''} aria-pressed={tier === t} onClick={() => setTier(t)}>{t}{t !== 'All' ? ` · ${ARTICLES.filter((a) => a.tier === t).length}` : ''}</button>)}
        </div>
        <div className="chips" style={{ margin: 0 }}>
          <button className={by === 'order' ? 'on' : ''} aria-pressed={by === 'order'} onClick={() => setBy('order')}>Reading order</button>
          <button className={by === 'path' ? 'on' : ''} aria-pressed={by === 'path'} onClick={() => setBy('path')}>By path</button>
        </div>
      </div>
      {by === 'order' ? <div className="list">{shown.map(row)}</div> : PATHS.map((path) => {
        const items = shown.filter((a) => a.path === path.id);
        if (!items.length) return null;
        const read = items.filter((a) => p.done[articleKey(a)]).length;
        return (
          <div key={path.id}>
            <div className="unit-h"><span><b>{path.title}</b> <span className="muted">· {path.level}</span></span><span className="muted">{read}/{items.length}</span></div>
            <p className="muted" style={{ margin: '0 2px 4px' }}>{path.blurb}</p>
            <div className="list">{items.map(row)}</div>
          </div>
        );
      })}
      <p className="muted" style={{ margin: '12px 2px 0' }}>Source: <a href={content.vidya.source} target="_blank" rel="noopener noreferrer">vidya-bodha.com</a> by {content.vidya.author}. All {ARTICLES.length} articles, checked on the live site on {content.vidya.auditedOn}.</p>
    </div>
  );
}

function SessionList({ track }: { track: SessionTrack }) {
  const p = useProgress();
  const next = nextSession(content, p, track);
  let n = 0;
  return (
    <div className="card">
      {content.units[track].map((u) => {
        const items = u.ids.map((id) => sessionById(id)!);
        const done = items.filter((s) => p.done[s.id]).length;
        return (
          <div key={u.title}>
            <div className="unit-h"><b>{u.title}</b><span className="muted">{done}/{items.length}</span></div>
            <div className="list">
              {items.map((s) => {
                n++;
                const known = p.tchk[`known:${s.id}`];
                const sub = s.kind === 'topic' ? s.goal : s.kind === 'lesson' || s.kind === 'outline' ? s.problems.map((x) => x.title).join(' · ') || 'Concept review' : '';
                return (
                  <Link className="li" key={s.id} href={`/s/${s.id}`}>
                    <span className="num">{n}</span>
                    <span className="mid"><span className={'t' + (p.done[s.id] ? ' read' : '')}>{s.title}</span><span className="s">{sub}</span></span>
                    {p.done[s.id] ? <span className="badge b-ok">{known ? 'Known' : 'Done'}</span> : s === next ? <span className="badge b-p">Next</span> : null}
                    <span className="chev">›</span>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
      {track === 'dsa' && <p className="muted" style={{ margin: '12px 2px 0' }}>Your record of solved problems is on the <Link href="/progress#solved">Progress</Link> page.</p>}
    </div>
  );
}

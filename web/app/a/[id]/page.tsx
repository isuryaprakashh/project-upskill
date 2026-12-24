'use client';

import { ARTICLES, articleById, articleKey, articlePrompt, complete, content, niceDate, pathById, today, todayArticle, uncomplete } from '@upskill/shared';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SpeakSheet } from '@/components/SpeakSheet';
import { Icon, ICONS, toast } from '@/components/ui';
import { updateProgress, useProgress } from '@/lib/progress';

const XP = 20;

export default function ArticlePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';
  const a = articleById(id);
  const p = useProgress();
  const router = useRouter();
  const [speak, setSpeak] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  if (!a) return <div className="card empty">That article isn’t in the Vidya Bodha list. <Link href="/tracks">See all articles</Link></div>;

  const key = articleKey(a);
  const read = !!p.done[key];
  const readOn = p.log?.[key];
  const path = pathById(a.path);
  const t = today();
  const todays = todayArticle(p, t);
  const aheadOfToday = !read && todays.article?.id !== a.id;
  const prev = ARTICLES[a.seq - 2];
  const next = ARTICLES[a.seq];
  const note = p.notes[key] ?? '';

  return (
    <>
      <div className="crumb">
        <button className="back" onClick={() => router.back()}>{'←'} Back</button>
        <span className="muted">System Design · {a.seq} of {ARTICLES.length}</span>
      </div>
      <h1 style={{ marginBottom: 8 }}>{a.title}</h1>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
        <span className="badge t-sd">{path?.title}{a.path !== 'standalone' ? ` · ${a.pathPos} of ${path?.count}` : ''}</span>
        <span className={`tier ${a.tier}`}>{a.tier}</span>
        <span className="badge">{a.minutes} min read</span>
        {a.difficulty && <span className="badge">{a.difficulty} path</span>}
        <span className="badge">{a.category}</span>
      </div>

      <div className="lmain stack">
        <div className="card">
          <h2 className="ch">1 · Read it on Vidya Bodha</h2>
          <p style={{ margin: '0 0 10px' }}>{a.description}</p>
          <a className="btn p w" style={{ textDecoration: 'none' }} href={a.url} target="_blank" rel="noopener noreferrer">Open the article ↗</a>
          <p className="muted" style={{ margin: '8px 0 0' }}>By {content.vidya.author}, published {a.published}. Prerequisites: not listed on the site. Follow the reading order.</p>
          {aheadOfToday && <div className="callout b-warn" style={{ marginTop: 10 }}>This is ahead of today’s article. Reading ahead is fine, but Today still gives you one article a day.</div>}
        </div>

        <div className="card">
          <h2 className="ch"><label htmlFor="anote">2 · Your notes</label></h2>
          <p className="muted" style={{ margin: '0 0 8px' }}>Write it in your own words: the problem, the key design choice, one trade-off. A few lines is enough. These come back with your revisions.</p>
          <textarea id="anote" style={{ minHeight: 140 }} placeholder={'Problem: …\nKey idea: …\nTrade-off: …'} value={note}
            onChange={(e) => updateProgress((cur) => ({ ...cur, notes: { ...cur.notes, [key]: e.target.value.slice(0, 6000) } }))} />
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
            <span className="muted">{note.length ? `${note.length} characters · saved` : 'Saved automatically'}</span>
            <button className="btn g" onClick={() => setSpeak(true)}><Icon d={ICONS.mic} />Explain it out loud</button>
          </div>
        </div>

        <div className={'aws' + (read ? '' : ' locked')}>
          <h2 className="ch" style={{ margin: '0 0 4px' }}>3 · On AWS {read ? '' : '(after you’ve read it)'}</h2>
          {!a.aws ? (
            <p className="muted" style={{ margin: 0 }}>No single AWS service maps to this article. That’s fine: the concept is what matters.</p>
          ) : read ? (
            <>
              <p style={{ margin: '0 0 6px', fontWeight: 600 }}>{a.aws.service}</p>
              <p style={{ margin: '0 0 10px' }}>{a.aws.what}</p>
              <a className="btn s" style={{ textDecoration: 'none' }} href={a.aws.url} target="_blank" rel="noopener noreferrer">AWS overview ↗</a>
              <p className="muted" style={{ margin: '8px 0 0' }}>Reading only. No lab and no AWS account needed.</p>
            </>
          ) : (
            <p className="muted" style={{ margin: 0 }}>Concept first. The matching AWS service unlocks when you mark this article as read.</p>
          )}
        </div>

        <div className="row" style={{ justifyContent: 'space-between' }}>
          {prev ? <Link className="muted" href={`/a/${prev.id}`}>← {prev.title}</Link> : <span />}
          {next ? <Link className="muted" href={`/a/${next.id}`} style={{ textAlign: 'right' }}>{next.title} →</Link> : <span />}
        </div>
      </div>

      <div className="foot2 lmain">
        {read ? (
          <>
            <span className="muted" style={{ alignSelf: 'center', flex: 1 }}>Read {readOn != null ? (readOn === t ? 'today' : `on ${niceDate(readOn)}`) : ''} ✓</span>
            <button className="btn s" onClick={() => { updateProgress((cur) => uncomplete(cur, key, XP)); toast('Marked as unread'); }}>Mark as unread</button>
          </>
        ) : (
          <button className="btn p" onClick={() => { updateProgress((cur) => complete(cur, key, XP)); toast('Read. AWS unlocked, and it’s in your revision queue.'); }}>I’ve read it</button>
        )}
      </div>
      {speak && <SpeakSheet prompt={articlePrompt(a)} onClose={() => setSpeak(false)} />}
    </>
  );
}

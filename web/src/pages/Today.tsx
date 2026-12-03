import {
  activity, ARTICLES, currentStreak, DAY_NAMES, describeKey, dueRevisions, isNewLearner, nextArticle, pathById, revise,
  sessionMeta, startLabel, today, todayArticle, todayPlan, TRACK, weekPlan,
} from '@upskill/shared';
import type { ProgressData } from '@upskill/shared';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon, Sheet, toast } from '../components/ui';
import { getSession } from '../lib/api';
import { updateProgress, useProgress } from '../lib/progress';

interface Completed { title: string; prev: ProgressData }

export function TodayPage() {
  const p = useProgress();
  const nav = useNavigate();
  const loc = useLocation();
  const user = getSession()?.user;
  const welcomeKey = `upskill-welcomed-2:${user?.id}`;
  const [welcome, setWelcome] = useState(() => { try { return !localStorage.getItem(welcomeKey); } catch { return false; } });
  const [completed, setCompleted] = useState<Completed | null>(() => (loc.state as { completed?: Completed } | null)?.completed ?? null);
  useEffect(() => { if (loc.state) nav('.', { replace: true, state: null }); }, [loc.state, nav]);

  const now = new Date();
  const t = today(now);
  const { article, doneToday: readToday } = todayArticle(p, t);
  const plan = todayPlan(p, now);
  const s = plan.session;
  const due = dueRevisions(p, t);
  const week = weekPlan(p, now);
  const last7 = activity(p, t - 6, t);
  const streak = currentStreak(p);
  const first = (user?.name ?? '').split(' ')[0];
  const hour = now.getHours();
  const tomorrow = readToday ? nextArticle(p) : null;
  const closeWelcome = () => { try { localStorage.setItem(welcomeKey, '1'); } catch { /* ignore */ } setWelcome(false); };
  const allDone = readToday && (plan.doneToday || !s);

  return (
    <>
      <div className="phead">
        <h1>{isNewLearner(p) ? `Welcome${first ? `, ${first}` : ''}` : `${hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}${first ? `, ${first}` : ''}`}</h1>
        <span className="meta">{DAY_NAMES[now.getDay()]} · {streak}-day streak</span>
      </div>

      {completed && (
        <div className="done-banner" role="status">
          <span className="done-ico" aria-hidden="true"><Icon d="M5 12l5 5 9-10" /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b>Done: {completed.title}</b>
            <span>Added to your revision queue · {streak}-day streak</span>
          </div>
          <button className="btn g" onClick={() => { updateProgress(() => completed.prev); setCompleted(null); }}>Undo</button>
          <button className="btn g" aria-label="Dismiss" onClick={() => setCompleted(null)}>✕</button>
        </div>
      )}

      <div className="today-grid">
        <div className="stack">
          {article ? (
            <section className={'art' + (readToday ? ' done' : '')} aria-label="Today’s article">
              <span className="k">{readToday ? 'Today’s article · read ✓' : 'Today’s article'} · System Design</span>
              <h2 className="tt">{article.title}</h2>
              <div className="meta2">
                <span className="badge t-sd">{pathById(article.path)?.title}</span>
                <span className={`tier ${article.tier}`}>{article.tier}</span>
                <span className="badge">{article.minutes} min read</span>
                <span className="badge">Article {article.seq} of {ARTICLES.length}</span>
              </div>
              <p className="desc">{article.description}</p>
              <div className="acts">
                {readToday ? (
                  <>
                    <Link className="btn p" style={{ textDecoration: 'none' }} to={`/a/${article.id}`}>{article.aws ? `Notes and AWS: ${article.aws.service}` : 'Your notes'}</Link>
                    <a className="btn s" style={{ textDecoration: 'none' }} href={article.url} target="_blank" rel="noopener noreferrer">Open again ↗</a>
                  </>
                ) : (
                  <>
                    <a className="btn p" style={{ textDecoration: 'none' }} href={article.url} target="_blank" rel="noopener noreferrer">Read on Vidya Bodha ↗</a>
                    <Link className="btn s" style={{ textDecoration: 'none' }} to={`/a/${article.id}`}>Notes and mark as read</Link>
                  </>
                )}
              </div>
              {tomorrow && <span className="muted" style={{ marginTop: 6 }}>Tomorrow: {tomorrow.title}</span>}
            </section>
          ) : (
            <section className="art done"><span className="k">System Design</span><h2 className="tt">You’ve read every Vidya Bodha article.</h2><p className="desc">Keep revising them from the queue. New articles will appear here when the site adds them.</p></section>
          )}

          {s ? (
            <button className="slot" onClick={() => nav(`/s/${s.id}`)}>
              <span className={`bul c-${plan.track}`} aria-hidden="true" />
              <span className="mid">
                <span className="k">{plan.doneToday ? 'Today’s session · done ✓' : plan.why}</span>
                <span className="t">{s.title}</span>
                <span className="s">{TRACK[plan.track].full} · {sessionMeta(s)}</span>
              </span>
              <span className={'btn ' + (plan.doneToday ? 's' : 'p')} style={{ alignSelf: 'center' }}>{plan.doneToday ? 'Review' : startLabel(s, p)}</span>
            </button>
          ) : (
            <div className="card muted">Every track session is finished. Today is just your article and revision.</div>
          )}

          <p className="muted" style={{ margin: '2px 2px 0' }}>
            {allDone ? 'That’s today done. Rest, or revise below if you feel like it.' : 'That’s all for today: one article and one session. Missed days don’t pile up.'}
          </p>
        </div>

        <div className="stack side2">
          <div className="card">
            <div className="sec-h"><h2>Revise · {due.length ? `${due.length} for today` : 'nothing due'}</h2><Link className="muted" to="/progress#revision">Queue</Link></div>
            {due.length === 0 ? (
              <p className="muted" style={{ margin: 0 }}>Finished items come back here after 1, 3, 7, 16 days and so on. Never more than three a day.</p>
            ) : due.map((k) => {
              const d = describeKey(k);
              if (!d) return null;
              return (
                <div className="revi" key={k}>
                  <span className={`wl-dot c-${d.track}`} aria-hidden="true" />
                  <span className="mid">
                    {d.external ? <a className="t" href={d.external} target="_blank" rel="noopener noreferrer">{d.title} ↗</a> : <Link className="t" to={d.href}>{d.title}</Link>}
                    <span className="s">{d.sub}{p.notes[k] ? ' · has your note' : ''}</span>
                  </span>
                  <button className="btn s" onClick={() => { updateProgress((cur) => revise(cur, k, false)); toast('Back tomorrow'); }}>Shaky</button>
                  <button className="btn s" onClick={() => { updateProgress((cur) => revise(cur, k, true)); toast('Nice. It comes back later.'); }}>Got it</button>
                </div>
              );
            })}
          </div>

          <div className="card">
            <div className="sec-h"><h2>This week</h2><Link className="muted" to="/progress">Progress</Link></div>
            <div className="wkrow">
              {week.map((d) => (
                <div key={d.day} className={'wkd' + (d.isToday ? ' now' : '')}>
                  <span className="cell" title={`${d.name}: ${TRACK[d.track].name}`}>
                    <i className={'pip sdp' + (d.article ? ' on' : '')} />
                    <i className={`pip c-${d.track}` + (d.session ? ' on' : '')} />
                  </span>
                  {d.name.slice(0, 3)}
                </div>
              ))}
            </div>
            <div className="legend">
              <span><i className="c-sd" />Article daily</span>
              <span><i className="c-dsa" />DSA Mon, Thu</span>
              <span><i className="c-java" />Java Tue, Fri</span>
              <span><i className="c-ai" />AI Wed, Sat, Sun</span>
            </div>
            <p className="muted" style={{ margin: '10px 0 0' }}>Last 7 days: {last7.articles} article{last7.articles === 1 ? '' : 's'}, {last7.sessions} session{last7.sessions === 1 ? '' : 's'}, {last7.problems} problem{last7.problems === 1 ? '' : 's'}, {last7.revisions} revision{last7.revisions === 1 ? '' : 's'}.</p>
          </div>
        </div>
      </div>

      {welcome && (
        <Sheet title="Project Upskill 2.0" onClose={closeWelcome}>
          <p className="muted" style={{ margin: '0 0 14px' }}>Four tracks, and a small, clear target every day:</p>
          <ol className="welcome-steps">
            <li><b>One Vidya Bodha article.</b> Every day, in a planned order. Read it on the site, write a short note here, then see the matching AWS service.</li>
            <li><b>One session.</b> DSA on Mon and Thu, Java + Backend on Tue and Fri, Python + AI on Wed, Sat and Sun.</li>
            <li><b>Up to three quick revisions.</b> Things you finished come back right before you’d forget them.</li>
            <li><b>No backlog.</b> Miss a day and nothing piles up. Today always shows just the next step.</li>
          </ol>
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn s" style={{ flex: 1 }} onClick={closeWelcome}>Look around</button>
            {article && <button className="btn p" style={{ flex: 1 }} onClick={() => { closeWelcome(); nav(`/a/${article.id}`); }}>Start with today’s article</button>}
          </div>
        </Sheet>
      )}
    </>
  );
}

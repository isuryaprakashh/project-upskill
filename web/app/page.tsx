'use client';

import { complete, content, emptyTaskState, ensureDailyOccurrences, getBacklog, today, todayArticle } from '@upskill/shared';
import type { TaskDefinition, TaskState } from '@upskill/shared';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { toast } from '@/components/ui';
import { updateProgress, useProgress } from '@/lib/progress';

const dateKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const defaults: TaskDefinition[] = [
  { id: 'daily-sd', title: 'Read one System Design article on Vidya Bodha', kind: 'system_design', recurrence: 'daily', active: true },
  { id: 'daily-dsa', title: 'Solve one DSA problem', kind: 'dsa', recurrence: 'daily', active: true },
];

export default function TodoPage() {
  const progress = useProgress();
  const state: TaskState = progress.tasks ?? emptyTaskState();
  const [tab, setTab] = useState<'today' | 'backlog' | 'history'>('today');
  const [draft, setDraft] = useState('');
  const [replace, setReplace] = useState(false);
  const day = dateKey();
  const article = todayArticle(progress, today());
  const problems = useMemo(
    () => content.sessions.dsa.flatMap((s) => ('problems' in s ? s.problems.map((p) => ({ ...p, sessionId: s.id, sessionTitle: s.title })) : [])),
    [],
  );
  const solved = new Set(Object.keys(progress.solved).filter((k) => progress.solved[k]).map((k) => k.replace(/^lc/, '')));
  const todays = state.occurrences.filter((o) => o.dueDate === day);
  const dsaOccurrence = todays.find((o) => o.definitionId === 'daily-dsa');
  const selected = problems.find((p) => p.slug === dsaOccurrence?.contentRef && !solved.has(String(p.num))) ?? problems.find((p) => !solved.has(String(p.num)));
  const backlog = getBacklog(state.occurrences).filter((o) => o.dueDate < day);
  const history = state.occurrences.filter((o) => o.status === 'completed').sort((a, b) => b.dueDate.localeCompare(a.dueDate)).slice(0, 50);

  const persist = (next: TaskState) => updateProgress((p) => ({ ...p, tasks: next }));
  const ensureToday = () => {
    const definitions = state.definitions.length ? state.definitions : defaults;
    const occurrences = ensureDailyOccurrences(day, definitions, state.occurrences);
    if (definitions !== state.definitions || occurrences !== state.occurrences) persist({ definitions, occurrences });
  };
  const toggle = (id: string) =>
    persist({
      ...state,
      occurrences: state.occurrences.map((o) =>
        o.id === id ? { ...o, status: o.status === 'completed' ? 'pending' : 'completed', completedAt: o.status === 'completed' ? undefined : new Date().toISOString() } : o,
      ),
    });
  const addTask = () => {
    const title = draft.trim();
    if (!title) return;
    const id = `custom-${Date.now()}`;
    const definition = { id, title, kind: 'custom' as const, recurrence: 'once' as const, active: true, dueDate: day };
    persist({
      definitions: [...state.definitions, definition],
      occurrences: [...state.occurrences, { id: `${id}:${day}`, definitionId: id, dueDate: day, status: 'pending' }],
    });
    setDraft('');
  };
  const replaceProblem = (slug: string) => {
    const problem = problems.find((p) => p.slug === slug);
    if (!problem || solved.has(String(problem.num))) return;
    const occurrence = dsaOccurrence ?? { id: `daily-dsa:${day}`, definitionId: 'daily-dsa', dueDate: day, status: 'pending' as const };
    persist({
      ...state,
      occurrences: [...state.occurrences.filter((o) => o.id !== occurrence.id), { ...occurrence, contentRef: slug, selectedBy: 'user' }],
    });
    setReplace(false);
  };

  const hasSeededRef = useMemo(() => ({ done: false }), []);
  useEffect(() => {
    // Only seed once per mount and only when today's occurrences are actually missing
    if (hasSeededRef.done) return;
    const definitions = state.definitions.length ? state.definitions : defaults;
    const occurrences = ensureDailyOccurrences(day, definitions, state.occurrences);
    if (occurrences.length !== state.occurrences.length || definitions.length !== state.definitions.length) {
      hasSeededRef.done = true;
      persist({ definitions, occurrences });
    } else {
      hasSeededRef.done = true;
    }
  }, [day, state.definitions, state.occurrences, hasSeededRef]);
  useEffect(() => {
    const sdDone = Object.entries(progress.log ?? {}).some(([key, completedDay]) => key.startsWith('vb:') && completedDay === today());
    const dsaDone = Object.entries(progress.log ?? {}).some(([key, completedDay]) => key.startsWith('lc') && completedDay === today());
    const next = state.occurrences.map((o) => {
      const completed = (o.definitionId === 'daily-sd' && sdDone) || (o.definitionId === 'daily-dsa' && dsaDone);
      return completed && o.status !== 'completed' ? { ...o, status: 'completed' as const, completedAt: new Date().toISOString() } : o;
    });
    if (next.some((o, i) => o !== state.occurrences[i])) persist({ ...state, occurrences: next });
  }, [progress.log, state.occurrences]);

  return (
    <div className="todo-page">
      <div className="phead">
        <div>
          <h1>To-do</h1>
          <p className="muted">A small, consistent plan. Missed habits stay attached to their original date and sync with your account.</p>
        </div>
        <span className="meta">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </div>
      <div className="seg" role="tablist">
        {(['today', 'backlog', 'history'] as const).map((x) => (
          <button key={x} role="tab" aria-selected={tab === x} className={tab === x ? 'on' : ''} onClick={() => setTab(x)}>
            {x === 'today' ? 'Today' : x === 'backlog' ? `Backlog ${backlog.length || ''}` : 'History'}
          </button>
        ))}
      </div>
      {tab === 'today' && (
        <>
          <section className="card todo-focus">
            <div className="todo-eyebrow">DAILY · SYSTEM DESIGN</div>
            <h2>{article.article?.title ?? 'Continue your System Design learning'}</h2>
            <p className="muted">One article from Vidya Bodha, every day.</p>
            {article?.article && (
              <div className="row">
                <a className="btn p" href={article.article.url} target="_blank" rel="noreferrer">Read on Vidya Bodha ↗</a>
                <Link className="btn s" href={`/a/${article.article.id}`}>Notes & progress</Link>
              </div>
            )}
          </section>
          <section className="card todo-focus">
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="todo-eyebrow">DAILY · DSA</div>
              <span className="badge">{selected?.level ?? 'Complete'}</span>
            </div>
            <h2>{selected ? selected.title : 'You have completed the curated DSA catalogue'}</h2>
            {selected && (
              <>
                <p className="muted">{selected.sessionTitle} · Problem #{selected.num}</p>
                <div className="row">
                  <Link className="btn p" href={`/s/${selected.sessionId}`}>Open problem</Link>
                  <button className="btn s" onClick={() => setReplace(!replace)}>Replace suggestion</button>
                  <button className="btn s" onClick={() => { updateProgress((p) => complete(p, `lc${selected.num}`, 20)); toast('Marked solved'); }}>Mark solved</button>
                </div>
                {replace && (
                  <div className="field" style={{ marginTop: 12 }}>
                    <label htmlFor="dsa-replace">Choose another unsolved problem</label>
                    <select id="dsa-replace" defaultValue="" onChange={(e) => replaceProblem(e.target.value)}>
                      <option value="" disabled>Select a problem</option>
                      {problems.filter((p) => !solved.has(String(p.num))).map((p) => (
                        <option key={p.slug} value={p.slug}>{p.title} · {p.level}</option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}
          </section>
          <section className="card">
            <h2 className="ch">Your tasks</h2>
            {todays.filter((o) => !['daily-sd', 'daily-dsa'].includes(o.definitionId)).map((o) => {
              const d = state.definitions.find((x) => x.id === o.definitionId);
              return (
                <label className="todo-item" key={o.id}>
                  <input type="checkbox" checked={o.status === 'completed'} onChange={() => toggle(o.id)} />
                  <span>{d?.title ?? 'Task'}</span>
                </label>
              );
            })}
            <form className="row todo-add" onSubmit={(e) => { e.preventDefault(); addTask(); }}>
              <input aria-label="New task" placeholder="Add a task for today…" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button className="btn p" type="submit">Add task</button>
            </form>
          </section>
        </>
      )}
      {tab === 'backlog' && (
        <section className="card">
          <h2 className="ch">Incomplete tasks</h2>
          {backlog.length === 0 ? (
            <p className="muted">Nothing waiting. Your habits don't duplicate across dates.</p>
          ) : (
            backlog.map((o) => (
              <label className="todo-item" key={o.id}>
                <input type="checkbox" checked={false} onChange={() => toggle(o.id)} />
                <span>{state.definitions.find((d) => d.id === o.definitionId)?.title ?? o.definitionId}<small>{o.dueDate}</small></span>
              </label>
            ))
          )}
        </section>
      )}
      {tab === 'history' && (
        <section className="card">
          <h2 className="ch">Completed tasks</h2>
          {history.length === 0 ? (
            <p className="muted">Your completed tasks will appear here.</p>
          ) : (
            history.map((o) => (
              <div className="todo-item" key={o.id}>
                <span>✓</span>
                <span>{state.definitions.find((d) => d.id === o.definitionId)?.title ?? o.definitionId}<small>{o.dueDate}</small></span>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}

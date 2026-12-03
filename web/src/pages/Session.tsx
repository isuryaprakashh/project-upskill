import { complete, content, indexOf, leetcode, LESSON_STEPS, plain, sessionById, speakSeconds, TOPIC_STEPS, TRACK, uncomplete, unitOf, week } from '@upskill/shared';
import type { LessonSession, OutlineSession, TopicSession } from '@upskill/shared';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { SpeakSheet } from '../components/SpeakSheet';
import { Check, Icon, ICONS, Rich, toast } from '../components/ui';
import { getProgressData, updateProgress, useProgress } from '../lib/progress';

const PAGES = LESSON_STEPS;
const SESSION_XP = 30, PROBLEM_XP = 20;
const toggleSolved = (key: string) =>
  updateProgress((p) => (p.solved[key] ? uncomplete(p, key, PROBLEM_XP) : complete(p, key, PROBLEM_XP)));
const toggleCheck = (id: string) => updateProgress((p) => ({ ...p, tchk: { ...p.tchk, [id]: !p.tchk[id] } }));

export function SessionPage() {
  const { id = '' } = useParams();
  const s = sessionById(id);
  const nav = useNavigate();
  const p = useProgress();
  const [speak, setSpeak] = useState<string | null>(null);

  useEffect(() => { window.scrollTo(0, 0); }, [id]);
  if (!s) return <div className="card empty">That session doesn’t exist. <Link to="/tracks">See all tracks</Link></div>;

  const T = TRACK[s.track];
  const done = !!p.done[s.id];
  const finish = (known = false) => {
    if (done) { updateProgress((cur) => uncomplete({ ...cur, tchk: { ...cur.tchk, [`known:${s.id}`]: false } }, s.id, SESSION_XP)); toast('Marked as not done'); return; }
    const prev = getProgressData();
    updateProgress((cur) => {
      const { [s.id]: _drop, ...pos } = cur.pos;
      return complete({ ...cur, pos, tchk: known ? { ...cur.tchk, [`known:${s.id}`]: true } : cur.tchk }, s.id, known ? 10 : SESSION_XP);
    });
    nav('/', { state: { completed: { title: s.title, prev } } });
  };
  const speakText = `Explain “${plain(s.title)}” in ${speakSeconds(week(p))} seconds`;

  return (
    <>
      <div className="crumb">
        <button className="back" onClick={() => nav(-1)}>{'←'} Back</button>
        <span className="muted">{T.name} {'·'} {unitOf(s)?.title} {'·'} {indexOf(s) + 1} of {content.sessions[s.track].length}</span>
      </div>
      <h1>{s.title}</h1>
      {s.kind === 'lesson' && <LessonView s={s} done={done} onFinish={() => finish()} onSpeak={() => setSpeak(speakText)} />}
      {s.kind === 'outline' && <OutlineView s={s} done={done} onFinish={() => finish()} onSpeak={() => setSpeak(speakText)} speakText={speakText} />}
      {s.kind === 'topic' && <TopicView s={s} done={done} onFinish={finish} onSpeak={() => setSpeak(speakText)} />}
      {speak && <SpeakSheet prompt={speak} onClose={() => setSpeak(null)} />}
    </>
  );
}

function Note({ id, label = 'One line: what tripped you up?', placeholder = 'I forgot to check the map before adding the number' }: { id: string; label?: string; placeholder?: string }) {
  const p = useProgress();
  return (
    <div className="card">
      <h2 className="ch"><label htmlFor="note">{label}</label></h2>
      <p className="muted" style={{ margin: '0 0 8px' }}>Your note comes back with this lesson in the revision queue.</p>
      <textarea id="note" placeholder={placeholder} value={p.notes[id] ?? ''} onChange={(e) => updateProgress((cur) => ({ ...cur, notes: { ...cur.notes, [id]: e.target.value } }))} />
    </div>
  );
}

/* ---------- full DSA lesson ---------- */
function LessonView({ s, done, onFinish, onSpeak }: { s: LessonSession; done: boolean; onFinish: () => void; onSpeak: () => void }) {
  const p = useProgress();
  const saved = p.pos[s.id];
  const [tab, setTab] = useState<'learn' | 'practice' | 'notes'>((saved?.t as 'learn' | 'practice' | 'notes') ?? 'learn');
  const [step, setStep] = useState(saved?.s ?? 0);
  const L = s.lesson;

  useEffect(() => {
    if (!done) updateProgress((cur) => ({ ...cur, pos: { ...cur.pos, [s.id]: { t: tab, s: step } } }));
    window.scrollTo(0, 0);
  }, [tab, step, s.id, done]);

  const last = step === PAGES.length - 1;
  return (
    <>
      <div className="seg" role="tablist">
        {(['learn', 'practice', 'notes'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}
      </div>
      {tab === 'learn' && (
        <div className="lgrid">
          <ol className="rail" aria-label="Lesson steps">
            {PAGES.map((name, i) => <li key={name}><button className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}><b>{i < step ? '✓' : i + 1}</b>{name}</button></li>)}
          </ol>
          <div className="lmain">
            <div className="prog">{PAGES.map((_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
            <p className="pname">Step {step + 1} of {PAGES.length} {'·'} {PAGES[step]}</p>
            <div className="stack">
              {step === 0 && (s.recallOf && !p.done[s.recallOf]
                ? <div className="card"><h2 className="ch">Warm-up skipped</h2><p style={{ margin: 0 }}>This warm-up recalls “{sessionById(s.recallOf)?.title}”, which you haven’t done yet. Tap Next.</p></div>
                : <Quiz s={s} />)}
              {step === 1 && <>
                <div><p className="q">{L.question}</p><p className="lead">{L.hook}</p><p className="para"><Rich text={L.plain} /></p></div>
                <div className="card"><h2 className="ch">What it is</h2><ul className="what">{L.what.map((w) => <li key={w}><Rich text={w} /></li>)}</ul></div>
              </>}
              {step === 2 && <>
                {/* The sketch is our own trusted course content, drawn as SVG. */}
                <div className="card"><div dangerouslySetInnerHTML={{ __html: L.sketchSvg }} /><p className="cap">{L.caption}</p></div>
                <div className="card"><h2 className="ch">{L.steps.title}</h2>{L.steps.items.map((x, i) => <div className="step" key={i}><b>{i + 1}</b><span>{x}</span></div>)}</div>
              </>}
              {step === 3 && <>
                <div className="card"><h2 className="ch">When to use what</h2>
                  <table className="tbl"><thead><tr>{L.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{L.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>
                </div>
                <div className="card"><h2 className="ch">Trade-off: {L.tradeoff.question}</h2>
                  <div className="dial"><i style={{ width: `${L.tradeoff.position}%` }} /><em style={{ left: `${L.tradeoff.position}%` }} /></div>
                  <div className="two"><div><b>{L.tradeoff.left[0]}</b>{L.tradeoff.left[1]}</div><div><b>{L.tradeoff.right[0]}</b>{L.tradeoff.right[1]}</div></div>
                </div>
              </>}
              {step === 4 && <>
                <div className="card"><h2 className="ch">In code {'·'} {L.code.label}</h2><pre>{L.code.text}</pre></div>
                <div className="one"><small>In one line</small><span>{L.oneLine}</span></div>
              </>}
              {step === 5 && <>
                <div className="card"><h2 className="ch">Say it in an interview</h2><ol className="recap">{L.recap.map((r) => <li key={r}>{r}</li>)}</ol></div>
                <button className="btn s" onClick={onSpeak}><Icon d={ICONS.mic} />Practise saying it out loud</button>
              </>}
            </div>
            <div className="foot2">
              {step > 0 && <button className="btn s" onClick={() => setStep(step - 1)}>Back</button>}
              <button className="btn p" onClick={() => (last ? (setStep(0), setTab('practice')) : setStep(step + 1))}>{last ? 'Practice →' : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {tab === 'practice' && (
        <div className="lmain">
          <div className="stack">{s.problems.map((pr) => <ProblemCard key={pr.num} pr={pr} />)}</div>
          <div className="foot2"><button className="btn p" onClick={() => setTab('notes')}>Notes {'→'}</button></div>
        </div>
      )}
      {tab === 'notes' && (
        <div className="lmain">
          <Note id={s.id} />
          <div className="foot2"><button className="btn p" onClick={onFinish}>{done ? 'Mark as not done' : 'Complete lesson'}</button></div>
        </div>
      )}
    </>
  );
}

function Quiz({ s }: { s: LessonSession }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = s.quiz[i];
  const order = useMemo(() => (q ? q.options.map((_, k) => k).sort(() => Math.random() - 0.5) : []), [q]);
  if (!q) return <div className="card"><h2 className="ch">{s.quizLabel}</h2><p style={{ margin: 0 }}>Warm-up done. Tap Next.</p></div>;
  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.answer) updateProgress((p) => ({ ...p, xp: p.xp + 10 }));
  };
  return (
    <div className="card">
      <h2 className="ch">{s.quizLabel} {'·'} {i + 1} of {s.quiz.length}</h2>
      <p style={{ fontWeight: 600, margin: '0 0 12px' }}>{q.q}</p>
      <div className="opts">
        {order.map((k) => <button key={k} className={'opt' + (picked !== null && k === q.answer ? ' ok' : picked === k ? ' no' : '')} disabled={picked !== null} onClick={() => pick(k)}>{q.options[k]}</button>)}
      </div>
      {picked !== null && <>
        <div className={'callout ' + (picked === q.answer ? 'b-ok' : 'b-bad')} style={{ marginTop: 10 }}><b>{picked === q.answer ? 'Correct. ' : 'Not quite. '}</b>{q.why}</div>
        <button className="btn s w" style={{ marginTop: 10 }} onClick={() => { setPicked(null); setI(i + 1); }}>{i < s.quiz.length - 1 ? 'Next question' : 'Finish warm-up'}</button>
      </>}
    </div>
  );
}

function ProblemCard({ pr }: { pr: LessonSession['problems'][number] }) {
  const p = useProgress();
  const [hints, setHints] = useState(0);
  const [showBrute, setShowBrute] = useState(false);
  const [showSol, setShowSol] = useState(false);
  const [left, setLeft] = useState(1500);
  const [running, setRunning] = useState(false);
  const t = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!running) return;
    t.current = setInterval(() => setLeft((v) => (v <= 1 ? (setRunning(false), 0) : v - 1)), 1000);
    return () => { if (t.current) clearInterval(t.current); };
  }, [running]);
  const key = `lc${pr.num}`;
  const all = pr.hints ?? [];
  return (
    <div className="card">
      <div className="row"><span className={`lvl ${pr.level}`}>{pr.level}</span><span className="muted">#{pr.num}</span></div>
      <h2 style={{ marginTop: 6 }}>{pr.title}</h2>
      <p style={{ margin: '4px 0 0' }}>{pr.ask}</p>
      {pr.boss && <div className="row callout b-warn" style={{ justifyContent: 'space-between', marginTop: 10 }}><span>Boss timer</span><b className="mono">{left === 0 ? 'Time!' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</b><button className="btn s" style={{ minHeight: 32 }} onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Start'}</button></div>}
      <a className="btn p w" style={{ marginTop: 12, textDecoration: 'none' }} href={leetcode(pr.slug)} target="_blank" rel="noopener noreferrer">Solve on LeetCode {'↗'}</a>
      <p className="muted" style={{ margin: '8px 0 0' }}>Order: say the brute force and its cost, then find the faster idea, then code it.</p>
      <div className="row" style={{ marginTop: 8, flexWrap: 'wrap' }}>
        <button className="btn s" style={{ flex: 1 }} disabled={showBrute} onClick={() => setShowBrute(true)}>1 · Brute force</button>
        <button className="btn s" style={{ flex: 1 }} disabled={hints >= all.length} onClick={() => setHints(hints + 1)}>{hints >= all.length ? 'No more hints' : `2 · Hint ${hints + 1}`}</button>
        <button className="btn s" style={{ flex: 1 }} disabled={showSol} onClick={() => setShowSol(true)}>3 · Optimized</button>
      </div>
      {showBrute && <div className="brute"><small>Brute force</small>{pr.brute}</div>}
      {all.slice(0, hints).map((h, i) => <div className="callout b-warn" style={{ marginTop: 8 }} key={i}><b>Hint {i + 1}:</b> {h}</div>)}
      {showSol && <div style={{ marginTop: 10 }}><pre>{pr.solution}</pre><p className="muted" style={{ margin: '8px 0 0' }}><b>Complexity:</b> {pr.complexity}</p><p className="muted" style={{ margin: '4px 0 0' }}><b>Common mistake:</b> {pr.mistake}</p></div>}
      <div style={{ marginTop: 6 }}><Check on={!!p.solved[key]} onChange={() => toggleSolved(key)}>I solved it on my own</Check></div>
    </div>
  );
}

/* ---------- DSA outline lessons ---------- */
function OutlineView({ s, done, onFinish, onSpeak, speakText }: { s: OutlineSession; done: boolean; onFinish: () => void; onSpeak: () => void; speakText: string }) {
  return (
    <div className="lmain">
      <div className="stack">
        <div className="card"><h2 className="ch">Learn</h2><p style={{ margin: 0 }}>{s.learn}</p></div>
        {s.problems.map((pr) => <ProblemCard key={pr.num} pr={pr} />)}
        {s.problems.length > 0 && <p className="muted" style={{ margin: 0 }}>Try first. Stuck for 20 minutes? Read the official editorial, then re-solve it when it comes back in your revision queue.</p>}
        <div className="card"><div className="row" style={{ justifyContent: 'space-between' }}><div><h2 className="ch" style={{ margin: '0 0 2px' }}>Speak it</h2><p className="muted" style={{ margin: 0 }}>{speakText}</p></div><button className="btn s" aria-label="Practise speaking" onClick={onSpeak}><Icon d={ICONS.mic} /></button></div></div>
        <Note id={s.id} />
      </div>
      <div className="foot2"><button className="btn p" onClick={onFinish}>{done ? 'Mark as not done' : 'Complete lesson'}</button></div>
    </div>
  );
}

/* ---------- Java + Backend and Python + AI lessons ---------- */
function TopicView({ s, done, onFinish, onSpeak }: { s: TopicSession; done: boolean; onFinish: (known?: boolean) => void; onSpeak: () => void }) {
  const p = useProgress();
  const saved = p.pos[s.id];
  const [step, setStep] = useState(saved?.t === 'topic' ? saved.s : 0);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const known = !!p.tchk[`known:${s.id}`];

  useEffect(() => {
    if (!done) updateProgress((cur) => ({ ...cur, pos: { ...cur.pos, [s.id]: { t: 'topic', s: step } } }));
    window.scrollTo(0, 0);
  }, [step, s.id, done]);

  const last = step === TOPIC_STEPS.length - 1;
  const practiceIds = s.practice.map((_, i) => `${s.id}-p${i}`);
  return (
    <div className="lgrid">
      <ol className="rail" aria-label="Lesson steps">
        {TOPIC_STEPS.map((name, i) => <li key={name}><button className={i === step ? 'on' : i < step ? 'done' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}><b>{i < step ? '✓' : i + 1}</b>{name}</button></li>)}
      </ol>
      <div className="lmain">
        <div className="prog">{TOPIC_STEPS.map((_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
        <p className="pname">Step {step + 1} of {TOPIC_STEPS.length} {'·'} {TOPIC_STEPS[step]} {'·'} about {s.minutes} min in total</p>
        <div className="stack">
          {step === 0 && <>
            <p className="q">Already comfortable with this?</p>
            <p className="lead">Answer each question in your head, then reveal. If you knew them all, mark the lesson as known: it skips ahead and comes back once in your revision queue to confirm.</p>
            <div className="card">
              {s.check.map((c, i) => (
                <div className="ckq" key={i}>
                  <p>{c.q}</p>
                  {shown[i] ? <div className="ans">{c.a}</div> : <button className="btn g" style={{ paddingLeft: 0 }} onClick={() => setShown({ ...shown, [i]: true })}>Reveal answer</button>}
                </div>
              ))}
            </div>
            {!done && <button className="btn s" onClick={() => onFinish(true)}>I knew all of these: mark as known</button>}
            {done && known && <div className="callout b-ok">You marked this as known. It will come back in your revision queue.</div>}
          </>}
          {step === 1 && <>
            <p className="q">{s.goal}</p>
            <p className="para2">{s.why}</p>
            {s.paper && <div className="paper"><b>Your research paper</b>{s.paper}</div>}
          </>}
          {step === 2 && <div className="card">{s.learn.map((x, i) => <p className="para2" key={i} style={i === s.learn.length - 1 ? { marginBottom: 0 } : undefined}><Rich text={x} /></p>)}</div>}
          {step === 3 && <>
            <div className="card"><h2 className="ch">In code {'·'} {s.code.label}</h2><pre>{s.code.text}</pre></div>
            <div className="card"><h2 className="ch">Watch out for</h2><ul className="what">{s.pitfalls.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </>}
          {step === 4 && <div className="card">
            <h2 className="ch">Practice: do these, not more</h2>
            {s.practice.map((x, i) => <Check key={practiceIds[i]} on={!!p.tchk[practiceIds[i]]} onChange={() => toggleCheck(practiceIds[i])}>{x}</Check>)}
          </div>}
          {step === 5 && <>
            <div className="card"><h2 className="ch">Recap: can you answer these now?</h2>
              {s.check.map((c, i) => <div className="ckq" key={i}><p>{c.q}</p><div className="ans">{c.a}</div></div>)}
            </div>
            <Note id={s.id} label="Your note: the one thing to remember" placeholder="Interfaces let me swap the payment provider and fake it in tests" />
            <button className="btn s" onClick={onSpeak}><Icon d={ICONS.mic} />Explain it out loud</button>
          </>}
        </div>
        <div className="foot2">
          {step > 0 && <button className="btn s" onClick={() => setStep(step - 1)}>Back</button>}
          {last
            ? <button className="btn p" onClick={() => onFinish()}>{done ? 'Mark as not done' : 'Complete lesson'}</button>
            : <button className="btn p" onClick={() => setStep(step + 1)}>{step === 0 ? 'Learn it' : 'Next'}</button>}
        </div>
      </div>
    </div>
  );
}

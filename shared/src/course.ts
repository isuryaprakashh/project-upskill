import { content } from './content';
import { gapFor, nextSession, speakSeconds, today, trackFor, week } from './logic';
import type { Article, Problem, ProgressData, Session, SessionTrack, Tier, Track, TrackId } from './types';

export const TRACK = Object.fromEntries(content.tracks.map((t) => [t.id, t])) as Record<TrackId, Track>;
export const TRACK_IDS: TrackId[] = ['sd', 'java', 'dsa', 'ai'];
export const SESSION_TRACKS: SessionTrack[] = ['java', 'dsa', 'ai'];
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const LESSON_STEPS = ['Warm-up', 'The idea', 'Picture it', 'Choose wisely', 'In code', 'Interview'];
export const TOPIC_STEPS = ['Check', 'Why it matters', 'Learn', 'In code', 'Practice', 'Recap'];
export const TIERS: Tier[] = ['Core', 'Recommended', 'Advanced', 'Optional'];

const byId = new Map<string, Session>();
const position = new Map<Session, number>();
SESSION_TRACKS.forEach((t) => content.sessions[t].forEach((s, i) => { byId.set(s.id, s); position.set(s, i); }));

export const sessionById = (id: string) => byId.get(id) ?? null;
export const indexOf = (s: Session) => position.get(s) ?? -1;
export const plain = (t: string) => t.replace(/["“”]/g, '');
export const leetcode = (slug: string) => `https://leetcode.com/problems/${slug}/`;
export const isWebUrl = (u: string) => /^https?:\/\//i.test(u);

/* ---------- Vidya Bodha articles ---------- */
export const ARTICLES: Article[] = [...content.vidya.articles].sort((a, b) => a.seq - b.seq);
export const PATHS = content.vidya.paths;
const articleMap = new Map(ARTICLES.map((a) => [a.id, a]));
export const articleById = (id: string) => articleMap.get(id) ?? null;
export const articleKey = (a: Article | string) => `vb:${typeof a === 'string' ? a : a.id}`;
export const pathById = (id: string) => PATHS.find((p) => p.id === id) ?? null;
export const isRead = (p: ProgressData, a: Article) => !!p.done[articleKey(a)];

/** The first unread article in the reading order. */
export const nextArticle = (p: ProgressData) => ARTICLES.find((a) => !isRead(p, a)) ?? null;

/**
 * Today's one article. If one was already read today it stays on Today (marked done)
 * and nothing else is offered: exactly one article a day.
 */
export function todayArticle(p: ProgressData, t = today()): { article: Article | null; doneToday: boolean } {
  const readToday = ARTICLES.filter((a) => isRead(p, a) && p.log?.[articleKey(a)] === t);
  if (readToday.length) return { article: readToday[readToday.length - 1], doneToday: true };
  return { article: nextArticle(p), doneToday: false };
}

/* ---------- sessions ---------- */

/** True until the learner finishes anything at all. */
export const isNewLearner = (p: ProgressData) => !Object.values(p.done).some(Boolean) && !Object.values(p.solved).some(Boolean);

export interface TodayPlan { track: SessionTrack; session: Session | null; doneToday: boolean; why: string }

/**
 * Today's one track session, with a one-line reason. The weekday decides the track;
 * missed days never pile up, because it is always just the next unfinished session.
 */
export function todayPlan(p: ProgressData, now = new Date()): TodayPlan {
  const t = today(now);
  const track = trackFor(content, now.getDay());
  const finished = content.sessions[track].find((s) => p.done[s.id] && p.log?.[s.id] === t);
  if (finished) return { track, session: finished, doneToday: true, why: `${DAY_NAMES[now.getDay()]}s are for ${TRACK[track].name}` };
  const s = nextSession(content, p, track);
  if (s) return { track, session: s, doneToday: false, why: `${DAY_NAMES[now.getDay()]}s are for ${TRACK[track].name}` };
  for (const k of SESSION_TRACKS) {
    const n = nextSession(content, p, k);
    if (n) return { track: k, session: n, doneToday: false, why: `${TRACK[track].name} is finished, so here’s ${TRACK[k].name}` };
  }
  return { track, session: null, doneToday: false, why: 'Every session is finished. Amazing.' };
}

/** Monday-first week with what is planned and what actually happened each day. */
export function weekPlan(p: ProgressData, now = new Date()) {
  const t = today(now);
  const monday = t - ((now.getDay() + 6) % 7);
  return [1, 2, 3, 4, 5, 6, 0].map((wd, i) => {
    const day = monday + i;
    const track = trackFor(content, wd);
    const logged = Object.entries(p.log ?? {}).filter(([, d]) => d === day).map(([k]) => k);
    return {
      day, name: DAY_NAMES[wd], track,
      article: logged.some((k) => k.startsWith('vb:')),
      session: logged.some((k) => byId.has(k)),
      isToday: day === t, isFuture: day > t,
    };
  });
}

export function unitOf(s: Session) {
  return content.units[s.track as SessionTrack].find((u) => u.ids.includes(s.id)) ?? null;
}

export function speakPrompt(s: Session | null): string {
  if (!s) return 'Explain the last thing you learned';
  return `Explain “${plain(s.title)}” in ${speakSeconds(1)} seconds`;
}
export const articlePrompt = (a: Article) => `Explain the main idea of “${a.title}” in 60 seconds`;

export function sessionMeta(s: Session): string {
  const n = indexOf(s) + 1;
  const total = content.sessions[s.track].length;
  const unit = s.unit;
  if (s.kind === 'lesson') return `${unit} · lesson ${n} of ${total} · ${s.problems.length} problem${s.problems.length === 1 ? '' : 's'}`;
  if (s.kind === 'outline') return `${unit} · lesson ${n} of ${total} · ${s.problems.length ? `${s.problems.length} problem${s.problems.length > 1 ? 's' : ''}` : 'concept review'}`;
  return `${unit} · lesson ${n} of ${total} · about ${s.minutes} min`;
}

/** The label on the big "start" button. */
export function startLabel(s: Session, p: ProgressData): string {
  const pos = p.pos[s.id];
  if (pos) return `Continue${pos.t === 'learn' ? ` at step ${pos.s + 1} of 6` : ''}`;
  return 'Start lesson';
}

/* ---------- progress ---------- */

export function trackProgress(p: ProgressData, id: TrackId): { done: number; total: number; pct: number } {
  if (id === 'sd') {
    const done = ARTICLES.filter((a) => isRead(p, a)).length;
    return { done, total: ARTICLES.length, pct: (done / ARTICLES.length) * 100 };
  }
  const list = content.sessions[id];
  const done = list.filter((s) => p.done[s.id]).length;
  return { done, total: list.length, pct: (done / list.length) * 100 };
}

export interface ProblemRef { problem: Problem; session: Session; key: string }
const problemList: ProblemRef[] = content.sessions.dsa.flatMap((s) => (s.kind === 'topic' ? [] : s.problems.map((problem) => ({ problem, session: s, key: `lc${problem.num}` }))));
const problemMap = new Map(problemList.map((r) => [r.key, r]));
export const ALL_PROBLEMS = problemList;
export const problemByKey = (key: string) => problemMap.get(key) ?? null;

/** Every solved problem with when it was solved and when it comes back for revision. */
export function solvedProblems(p: ProgressData) {
  return problemList.filter((r) => p.solved[r.key]).map((r) => ({
    ...r, solvedOn: p.log?.[r.key] ?? null, rev: p.rev?.[r.key] ?? null,
  }));
}

/** What a revision-queue key points to, for display. */
export function describeKey(key: string): { kind: 'article' | 'session' | 'problem'; title: string; sub: string; track: TrackId; href: string; external?: string } | null {
  if (key.startsWith('vb:')) {
    const a = articleById(key.slice(3));
    return a ? { kind: 'article', title: a.title, sub: `Vidya Bodha · ${pathById(a.path)?.title ?? ''}`, track: 'sd', href: `/a/${a.id}`, external: a.url } : null;
  }
  if (key.startsWith('lc')) {
    const r = problemByKey(key);
    return r ? { kind: 'problem', title: `${r.problem.num}. ${r.problem.title}`, sub: `Re-solve · ${r.session.unit}`, track: 'dsa', href: `/s/${r.session.id}`, external: leetcode(r.problem.slug) } : null;
  }
  const s = sessionById(key);
  return s ? { kind: 'session', title: s.title, sub: `Recall · ${TRACK[s.track].name}`, track: s.track, href: `/s/${s.id}` } : null;
}

/** Counts of what happened between two days (inclusive). */
export function activity(p: ProgressData, from: number, to: number) {
  const inRange = (d: number) => d >= from && d <= to;
  const keys = Object.entries(p.log ?? {}).filter(([, d]) => inRange(d)).map(([k]) => k);
  const sessions = keys.filter((k) => byId.has(k));
  const per: Record<SessionTrack, number> = { java: 0, dsa: 0, ai: 0 };
  for (const k of sessions) per[byId.get(k)!.track as SessionTrack]++;
  const activeDays = Object.keys(p.days).map(Number).filter(inRange).length;
  const revisions = Object.entries(p.revDays ?? {}).filter(([d]) => inRange(Number(d))).reduce((n, [, c]) => n + c, 0);
  return {
    articles: keys.filter((k) => k.startsWith('vb:')).length,
    sessions: sessions.length, per,
    problems: keys.filter((k) => k.startsWith('lc')).length,
    revisions, activeDays,
    minutes: keys.filter((k) => k.startsWith('vb:')).reduce((n, k) => n + (articleById(k.slice(3))?.minutes ?? 0), 0),
  };
}

/** Weekly summaries, newest first, Monday to Sunday. */
export function weeklySummaries(p: ProgressData, count = 6, now = new Date()) {
  const t = today(now);
  const monday = t - ((now.getDay() + 6) % 7);
  return Array.from({ length: count }, (_, i) => {
    const from = monday - 7 * i;
    return { from, to: from + 6, current: i === 0, ...activity(p, from, Math.min(from + 6, t)) };
  });
}

/** Days until a revision item is due (negative or zero means due now). */
export const dueIn = (p: ProgressData, key: string, t = today()) => (p.rev?.[key] ? p.rev[key].due - t : null);
export { gapFor, week };

/** Day number (days since 1970) for a YYYY-MM-DD string, or null. */
export const dayOf = (iso: string) => (iso ? Math.floor(Date.parse(iso) / 86400000) : null);
export const isoOf = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10);
export const niceDate = (day: number) => new Date(day * 86400000).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });

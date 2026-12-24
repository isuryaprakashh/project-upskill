import type { Content, ProgressData, Session, SessionTrack } from './types';
import { emptyTaskState, mergeTaskState } from './tasks';

export const emptyProgress = (): ProgressData => ({ done: {}, solved: {}, notes: {}, read: {}, tchk: {}, pos: {}, speak: {}, days: {}, xp: 0, streak: 0, last: null, start: null, epoch: 0, log: {}, rev: {}, revDays: {}, tasks: emptyTaskState() });

/** Days since 1 Jan 1970 in the device's own time zone. */
export function today(now = new Date()): number {
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
}

/** Weeks since the learner started (1-based). Only used for labels: nothing is ever "behind". */
export function week(p: ProgressData, t = today()): number {
  const start = p.start ?? t;
  return Math.max(1, Math.floor((t - start) / 7) + 1);
}

/** Which track's session is scheduled for a weekday (0 = Sunday). The Vidya Bodha article is every day. */
export function trackFor(content: Content, weekday: number): SessionTrack {
  return content.schedule[weekday];
}

export function nextSession(content: Content, p: ProgressData, track: SessionTrack): Session | null {
  return content.sessions[track].find((s) => !p.done[s.id]) ?? null;
}

export function currentStreak(p: ProgressData, t = today()): number {
  if (p.last == null) return 0;
  return p.last === t || p.last === t - 1 ? p.streak : 0;
}

export const speakSeconds = (wk: number) => (wk <= 8 ? 60 : wk <= 16 ? 120 : 180);

/** Returns a new progress object with XP added and today's streak counted. */
export function bump(p: ProgressData, xp: number, t = today()): ProgressData {
  const next: ProgressData = { ...p, xp: p.xp + xp, days: { ...p.days, [t]: 1 } };
  if (p.last !== t) {
    next.streak = p.last === t - 1 ? p.streak + 1 : 1;
    next.last = t;
  }
  if (next.start == null) next.start = t;
  return next;
}

/* ---------- spaced revision ---------- */

/** Days until an item comes back, after n good revisions. */
export const REVISION_GAPS = [1, 3, 7, 16, 35, 70];
export const gapFor = (n: number) => REVISION_GAPS[Math.min(n, REVISION_GAPS.length - 1)];

/**
 * Marks an item done (a session id, `vb:<slug>` for an article, or `lc<num>` for a problem),
 * logs the day, and puts it in the revision queue. Problems use `solved`, everything else `done`.
 */
export function complete(p: ProgressData, key: string, xp: number, t = today()): ProgressData {
  const flag = key.startsWith('lc') ? 'solved' : 'done';
  const rev = { ...(p.rev ?? {}) };
  if (!rev[key]) rev[key] = { n: 0, due: t + gapFor(0) };
  return bump({ ...p, [flag]: { ...p[flag], [key]: true }, log: { ...(p.log ?? {}), [key]: t }, rev }, xp, t);
}

/** Undoes complete(): clears the flag, the log entry and the revision entry. */
export function uncomplete(p: ProgressData, key: string, xp: number): ProgressData {
  const flag = key.startsWith('lc') ? 'solved' : 'done';
  const { [key]: _l, ...log } = p.log ?? {};
  const { [key]: _r, ...rev } = p.rev ?? {};
  return { ...p, [flag]: { ...p[flag], [key]: false }, log, rev, xp: Math.max(0, p.xp - xp) };
}

/** Records one revision. Remembered well: the gap grows. Shaky: it comes back tomorrow. */
export function revise(p: ProgressData, key: string, remembered: boolean, t = today()): ProgressData {
  const cur = p.rev?.[key] ?? { n: 0, due: t };
  const n = remembered ? cur.n + 1 : 0;
  const revDays = { ...(p.revDays ?? {}), [t]: (p.revDays?.[t] ?? 0) + 1 };
  return bump({ ...p, rev: { ...(p.rev ?? {}), [key]: { n, due: t + gapFor(n) } }, revDays }, 5, t);
}

/** At most `limit` items due today, oldest first. Missed days never pile up into a bigger list. */
export function dueRevisions(p: ProgressData, t = today(), limit = 3): string[] {
  return Object.entries(p.rev ?? {})
    .filter(([k, r]) => r.due <= t && (p.done[k] || p.solved[k]))
    .sort((a, b) => a[1].due - b[1].due || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([k]) => k);
}

/**
 * Combines progress from two devices so nothing is lost:
 * anything done on either device stays done, and the longer note wins.
 */
export function mergeProgress(a: ProgressData, b: ProgressData): ProgressData {
  // After a reset, the newer copy replaces the older one instead of merging with it.
  const ea = a.epoch ?? 0, eb = b.epoch ?? 0;
  if (ea !== eb) return ea > eb ? a : b;
  const or = (x: Record<string, boolean>, y: Record<string, boolean>) => {
    const out: Record<string, boolean> = { ...x };
    for (const k of Object.keys(y)) out[k] = !!(x[k] || y[k]);
    return out;
  };
  const notes: Record<string, string> = { ...a.notes };
  for (const k of Object.keys(b.notes)) if ((b.notes[k] ?? '').length > (notes[k] ?? '').length) notes[k] = b.notes[k];
  const newer = (a.last ?? -1) >= (b.last ?? -1) ? a : b;
  const starts = [a.start, b.start].filter((v): v is number => v != null);
  // pos: keep the further-along position for each lesson
  const pos: ProgressData['pos'] = { ...b.pos };
  for (const k of Object.keys(a.pos)) { const x = a.pos[k], y = b.pos[k]; if (!y || x.s >= y.s) pos[k] = x; }
  const done = or(a.done, b.done), solved = or(a.solved, b.solved);
  for (const k of Object.keys(pos)) if (done[k]) delete pos[k];
  // log: the earliest completion day; rev: the copy that was revised more recently
  const log: Record<string, number> = { ...(b.log ?? {}) };
  for (const [k, d] of Object.entries(a.log ?? {})) log[k] = log[k] == null ? d : Math.min(log[k], d);
  const rev: NonNullable<ProgressData['rev']> = { ...(b.rev ?? {}) };
  for (const [k, r] of Object.entries(a.rev ?? {})) { const o = rev[k]; if (!o || r.due > o.due || (r.due === o.due && r.n > o.n)) rev[k] = r; }
  const revDays: Record<string, number> = { ...(b.revDays ?? {}) };
  for (const [d, n] of Object.entries(a.revDays ?? {})) revDays[d] = Math.max(n, revDays[d] ?? 0);
  return {
    done, solved, read: or(a.read, b.read), tchk: or(a.tchk, b.tchk),
    notes, pos, speak: { ...b.speak, ...a.speak }, days: { ...b.days, ...a.days },
    xp: Math.max(a.xp, b.xp), streak: newer.streak, last: newer.last, start: starts.length ? Math.min(...starts) : null, epoch: ea,
    log, rev, revDays, tasks: mergeTaskState(a.tasks, b.tasks),
  };
}

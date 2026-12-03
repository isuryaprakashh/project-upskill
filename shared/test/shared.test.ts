import { describe, expect, it, vi } from 'vitest';
import {
  todayPlan, weekPlan, TRACK, ARTICLES, PATHS, todayArticle, articleKey, complete, uncomplete, revise, dueRevisions, weeklySummaries,
  solvedProblems, describeKey, unitOf, gapFor,
  ApiError, bump, content, createClient, createProgressSync, currentStreak, emptyProgress,
  indexOf, mergeProgress, nextSession, sessionById, speakSeconds, startLabel, trackFor, trackProgress, week,
} from '../src';
import type { KeyValueStore, ProgressData } from '../src';

const memStore = (): KeyValueStore & { map: Map<string, string> } => {
  const map = new Map<string, string>();
  return { map, get: async (k) => map.get(k) ?? null, set: async (k, v) => { map.set(k, v); }, del: async (k) => { map.delete(k); } };
};

describe('course content', () => {
  it('has exactly four tracks and unique ids', () => {
    expect(content.tracks.map((t) => t.id)).toEqual(['sd', 'java', 'dsa', 'ai']);
    const counts = Object.fromEntries(Object.entries(content.sessions).map(([k, v]) => [k, v.length]));
    expect(counts).toEqual({ dsa: 72, java: 31, ai: 27 });
    const ids = Object.values(content.sessions).flat().map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('keeps every original DSA session id, so old progress still counts', () => {
    for (const id of ['w1d1', 'w7d7', 'dsa50', 'dsa72']) expect(sessionById(id)?.track).toBe('dsa');
    expect(sessionById('w1d1')!.title).toMatch(/Big-O/);
    expect(indexOf(sessionById('w1d1')!)).toBe(0);
    expect(sessionById('nope')).toBeNull();
  });
  it('orders DSA by topic: linked lists before stacks, greedy before DP', () => {
    const order = content.sessions.dsa.map((s) => s.id);
    expect(order.indexOf('w5d4')).toBeLessThan(order.indexOf('w5d1'));
    expect(order.indexOf('dsa65')).toBeLessThan(order.indexOf('dsa57'));
    expect(unitOf(sessionById('w5d4')!)?.title).toBe('Linked lists');
  });
  it('gives every DSA problem a brute-force idea', () => {
    for (const s of content.sessions.dsa) if (s.kind !== 'topic') for (const pr of s.problems) expect(pr.brute.length).toBeGreaterThan(10);
  });
  it('gives every Java and AI lesson a prerequisite check', () => {
    for (const s of [...content.sessions.java, ...content.sessions.ai]) if (s.kind === 'topic') expect(s.check.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Vidya Bodha articles', () => {
  it('lists all 80 real articles once, in reading order, all on vidya-bodha.com', () => {
    expect(ARTICLES).toHaveLength(80);
    expect(new Set(ARTICLES.map((a) => a.id)).size).toBe(80);
    expect(ARTICLES.map((a) => a.seq)).toEqual(ARTICLES.map((_, i) => i + 1));
    for (const a of ARTICLES) expect(a.url).toBe(`https://www.vidya-bodha.com/articles/${a.id}`);
    expect(ARTICLES[0].path).toBe('system-design-fundamentals');
    expect(PATHS.reduce((n, p) => n + p.count, 0)).toBe(80);
  });
  it('shows one article a day and keeps it after it is read', () => {
    let p = emptyProgress();
    expect(todayArticle(p, 100)).toEqual({ article: ARTICLES[0], doneToday: false });
    p = complete(p, articleKey(ARTICLES[0]), 20, 100);
    expect(todayArticle(p, 100)).toEqual({ article: ARTICLES[0], doneToday: true });
    expect(todayArticle(p, 101).article).toBe(ARTICLES[1]);
    // a missed week still gives just one article, the next one
    expect(todayArticle(p, 108).article).toBe(ARTICLES[1]);
  });
});

describe('schedule and streaks', () => {
  it('picks one track session per weekday: DSA Mon/Thu, Java Tue/Fri, AI Wed/Sat/Sun', () => {
    expect([1, 2, 3, 4, 5, 6, 0].map((d) => trackFor(content, d))).toEqual(['dsa', 'java', 'ai', 'dsa', 'java', 'ai', 'ai']);
  });
  it('counts weeks from the start day', () => {
    const p = { ...emptyProgress(), start: 100 };
    expect(week(p, 100)).toBe(1);
    expect(week(p, 107)).toBe(2);
    expect([week(p, 50), speakSeconds(1), speakSeconds(9), speakSeconds(17)]).toEqual([1, 60, 120, 180]);
  });
  it('grows a streak on consecutive days and resets after a gap', () => {
    let p = bump(emptyProgress(), 30, 10);
    expect([p.streak, p.xp, p.start]).toEqual([1, 30, 10]);
    p = bump(p, 10, 10);
    expect(p.streak).toBe(1);
    p = bump(p, 10, 11);
    expect(p.streak).toBe(2);
    expect(currentStreak(p, 12)).toBe(2);
    expect(currentStreak(p, 13)).toBe(0);
    expect(bump(p, 0, 15).streak).toBe(1);
  });
  it('finds the next unfinished session and the right button label', () => {
    const p = { ...emptyProgress(), done: { w1d1: true }, pos: { w1d2: { t: 'learn', s: 2 } } };
    const n = nextSession(content, p, 'dsa')!;
    expect(n.id).toBe('w1d2');
    expect(startLabel(n, p)).toBe('Continue at step 3 of 6');
    expect(startLabel(sessionById('w1d3')!, p)).toBe('Start lesson');
    expect(trackProgress(p, 'dsa')).toMatchObject({ done: 1, total: 72 });
  });
});

describe('today plan', () => {
  it('follows the weekday and never builds a backlog', () => {
    const tuesday = new Date(2026, 10, 24);
    const plan = todayPlan(emptyProgress(), tuesday);
    expect(plan.track).toBe('java');
    expect(plan.session?.id).toBe('j01');
    expect(plan.why).toBe('Tuesdays are for Java + Backend');
  });
  it('keeps today’s finished session on Today instead of offering another', () => {
    const tuesday = new Date(2026, 10, 24, 12);
    const t = Math.floor((tuesday.getTime() - tuesday.getTimezoneOffset() * 60000) / 86400000);
    const p = complete(emptyProgress(), 'j01', 30, t);
    const plan = todayPlan(p, tuesday);
    expect([plan.session?.id, plan.doneToday]).toEqual(['j01', true]);
  });
  it('lists the week Monday first', () => {
    expect(weekPlan(emptyProgress()).map((d) => d.name.slice(0, 3))).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    expect(TRACK.sd.name).toBe('System design');
  });
});

describe('revision queue', () => {
  it('schedules finished items, grows the gap when remembered, and resets when shaky', () => {
    let p = complete(emptyProgress(), 'lc1', 20, 10);
    expect(p.solved.lc1).toBe(true);
    expect(p.rev?.lc1).toEqual({ n: 0, due: 11 });
    expect(dueRevisions(p, 10)).toEqual([]);
    expect(dueRevisions(p, 11)).toEqual(['lc1']);
    p = revise(p, 'lc1', true, 11);
    expect(p.rev?.lc1).toEqual({ n: 1, due: 11 + gapFor(1) });
    p = revise(p, 'lc1', false, 14);
    expect(p.rev?.lc1).toEqual({ n: 0, due: 15 });
    expect(p.revDays).toEqual({ 11: 1, 14: 1 });
  });
  it('shows at most three items, however long you were away', () => {
    let p = emptyProgress();
    for (const k of ['j01', 'j02', 'j03', 'j04', 'j05']) p = complete(p, k, 30, 1);
    expect(dueRevisions(p, 400)).toHaveLength(3);
  });
  it('undoes a completion completely', () => {
    const p = uncomplete(complete(emptyProgress(), 'j01', 30, 5), 'j01', 30);
    expect([p.done.j01, p.log?.j01, p.rev?.j01, p.xp]).toEqual([false, undefined, undefined, 0]);
  });
  it('describes queue items and lists solved problems with their dates', () => {
    const p = complete(complete(emptyProgress(), 'lc1', 20, 3), articleKey('design-a-load-balancer'), 20, 4);
    expect(describeKey('lc1')?.title).toBe('1. Two Sum');
    expect(describeKey('vb:design-a-load-balancer')?.external).toBe('https://www.vidya-bodha.com/articles/design-a-load-balancer');
    expect(describeKey('j01')?.track).toBe('java');
    expect(solvedProblems(p).map((r) => [r.key, r.solvedOn])).toEqual([['lc1', 3]]);
  });
  it('summarises each week', () => {
    const now = new Date(2026, 10, 25, 12); // a Wednesday
    const t = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
    let p = complete(emptyProgress(), articleKey(ARTICLES[0]), 20, t);
    p = complete(p, 'a01', 30, t - 1);
    p = complete(p, 'j01', 30, t - 7);
    const [cur, prev] = weeklySummaries(p, 2, now);
    expect([cur.articles, cur.sessions, cur.per.ai]).toEqual([1, 1, 1]);
    expect([prev.sessions, prev.per.java]).toEqual([1, 1]);
  });
});

describe('merging two devices', () => {
  it('never loses work from either side', () => {
    const a: ProgressData = { ...emptyProgress(), done: { x: true }, notes: { x: 'short' }, xp: 50, streak: 3, last: 20, start: 5, pos: { y: { t: 'learn', s: 1 } } };
    const b: ProgressData = { ...emptyProgress(), done: { y: true }, notes: { x: 'a longer note' }, xp: 70, streak: 1, last: 18, start: 3, solved: { lc1: true } };
    const m = mergeProgress(a, b);
    expect(m.done).toEqual({ x: true, y: true });
    expect(m.notes.x).toBe('a longer note');
    expect([m.xp, m.streak, m.last, m.start]).toEqual([70, 3, 20, 3]);
    expect(m.solved.lc1).toBe(true);
    expect(m.pos.y).toBeUndefined(); // y is done, so its bookmark is dropped
  });
  it('merges completion days and revision state', () => {
    const a: ProgressData = { ...emptyProgress(), log: { x: 5, y: 9 }, rev: { x: { n: 2, due: 30 } }, revDays: { 7: 2 } };
    const b: ProgressData = { ...emptyProgress(), log: { x: 4 }, rev: { x: { n: 1, due: 12 }, z: { n: 0, due: 3 } }, revDays: { 7: 1, 8: 1 } };
    const m = mergeProgress(a, b);
    expect(m.log).toEqual({ x: 4, y: 9 });
    expect(m.rev).toEqual({ x: { n: 2, due: 30 }, z: { n: 0, due: 3 } });
    expect(m.revDays).toEqual({ 7: 2, 8: 1 });
  });
  it('accepts old copies without the 2.0 fields', () => {
    const old = { ...emptyProgress() } as ProgressData;
    delete old.log; delete old.rev; delete old.revDays;
    expect(mergeProgress(old, old).log).toEqual({});
  });
  it('lets a reset win over an older copy, in either order', () => {
    const old: ProgressData = { ...emptyProgress(), done: { w1d1: true }, xp: 90, epoch: 0 };
    const reset: ProgressData = { ...emptyProgress(), epoch: 1, start: 50 };
    expect(mergeProgress(old, reset).done).toEqual({});
    expect(mergeProgress(reset, old).done).toEqual({});
    expect(mergeProgress(reset, old).epoch).toBe(1);
  });
  it('keeps the further-along lesson position', () => {
    const a = { ...emptyProgress(), pos: { z: { t: 'learn', s: 1 } } };
    const b = { ...emptyProgress(), pos: { z: { t: 'learn', s: 4 } } };
    expect(mergeProgress(a, b).pos.z.s).toBe(4);
  });
});

/** A tiny fake backend, enough to test the client and sync. */
function fakeServer() {
  let version = 0;
  let data = emptyProgress();
  let accessOk = true;
  const calls: string[] = [];
  const reply = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body });
  const fetch = vi.fn(async (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => {
    const path = url.replace('http://api', '');
    const method = init?.method ?? 'GET';
    calls.push(`${method} ${path}`);
    const body = init?.body ? JSON.parse(init.body) : null;
    const user = { id: 'u1', email: 'a@b.co', name: 'A', createdAt: '' };
    if (path === '/auth/login') return reply(200, { user, accessToken: 'A1', refreshToken: 'R1' });
    if (path === '/auth/refresh') return reply(200, { user, accessToken: 'A2', refreshToken: 'R2' });
    if (!accessOk && init?.headers?.Authorization === 'Bearer A1') return reply(401, { error: 'Session expired' });
    if (path === '/progress' && method === 'GET') return reply(200, { version, data });
    if (path === '/progress' && method === 'PUT') {
      if (body.version !== version) return reply(409, { error: 'Out of date', version, data });
      version += 1; data = body.data; return reply(200, { version });
    }
    if (path === '/jobs') return reply(200, { jobs: [] });
    return reply(404, { error: 'Not found' });
  });
  return { fetch, calls, expireAccess: () => { accessOk = false; }, server: () => ({ version, data }), otherDevice: (d: ProgressData) => { version += 1; data = d; } };
}

describe('api client', () => {
  it('saves the session and restores it on the next start', async () => {
    const store = memStore();
    const s = fakeServer();
    const c1 = createClient({ baseUrl: 'http://api', store, fetch: s.fetch });
    await c1.login('a@b.co', 'pw');
    const c2 = createClient({ baseUrl: 'http://api', store, fetch: s.fetch });
    await c2.load();
    expect(c2.getSession()?.user.id).toBe('u1');
  });
  it('renews an expired access token once, transparently', async () => {
    const s = fakeServer();
    const c = createClient({ baseUrl: 'http://api', store: memStore(), fetch: s.fetch });
    await c.login('a@b.co', 'pw');
    s.expireAccess();
    expect(await c.listJobs()).toEqual([]);
    expect(s.calls).toContain('POST /auth/refresh');
    expect(c.getSession()?.accessToken).toBe('A2');
  });
  it('turns network failures into a friendly error', async () => {
    const c = createClient({ baseUrl: 'http://api', store: memStore(), fetch: async () => { throw new Error('offline'); } });
    await expect(c.login('a', 'b')).rejects.toMatchObject({ status: 0 });
    await expect(c.listJobs()).rejects.toBeInstanceOf(ApiError);
  });
});

describe('progress sync', () => {
  it('saves locally at once, then syncs to the server', async () => {
    const s = fakeServer();
    const store = memStore();
    const client = createClient({ baseUrl: 'http://api', store, fetch: s.fetch });
    await client.login('a@b.co', 'pw');
    const sync = createProgressSync({ client, store, pushDelayMs: 5, persistDelayMs: 1 });
    await sync.start();
    sync.update((p) => ({ ...p, done: { w1d1: true } }));
    expect(sync.getData().done.w1d1).toBe(true);
    await sync.flush();
    expect(s.server().data.done.w1d1).toBe(true);
    expect(sync.getStatus()).toBe('saved');
  });
  it('merges when another device saved first', async () => {
    const s = fakeServer();
    const client = createClient({ baseUrl: 'http://api', store: memStore(), fetch: s.fetch });
    await client.login('a@b.co', 'pw');
    const sync = createProgressSync({ client, store: memStore(), pushDelayMs: 5 });
    await sync.start();
    s.otherDevice({ ...emptyProgress(), done: { phone: true } });
    sync.update((p) => ({ ...p, done: { ...p.done, laptop: true } }));
    await sync.flush();
    expect(s.server().data.done).toEqual({ phone: true, laptop: true });
  });
  it('resets everywhere, even when another device still has old progress', async () => {
    const s = fakeServer();
    const client = createClient({ baseUrl: 'http://api', store: memStore(), fetch: s.fetch });
    await client.login('a@b.co', 'pw');
    const laptop = createProgressSync({ client, store: memStore(), pushDelayMs: 5 });
    await laptop.start();
    laptop.update((p) => ({ ...p, done: { w1d1: true }, xp: 30 }));
    await laptop.flush();
    const phone = createProgressSync({ client, store: memStore(), pushDelayMs: 5 });
    await phone.start();
    expect(phone.getData().done.w1d1).toBe(true);
    await laptop.reset();
    expect(s.server().data.done).toEqual({});
    phone.update((p) => ({ ...p, notes: { x: 'old phone note' } }));
    await phone.flush();
    expect(s.server().data.done).toEqual({});
    expect(s.server().data.epoch).toBe(1);
    expect(phone.getData().done).toEqual({});
  });
  it('reports offline and keeps working without a server', async () => {
    const client = createClient({ baseUrl: 'http://api', store: memStore(), fetch: async () => { throw new Error('x'); } });
    const store = memStore();
    store.map.set('upskill-auth', JSON.stringify({ user: { id: 'u1' }, accessToken: 'A', refreshToken: 'R' }));
    const c = createClient({ baseUrl: 'http://api', store, fetch: async () => { throw new Error('x'); } });
    await c.load();
    const sync = createProgressSync({ client: c, store, pushDelayMs: 5 });
    await sync.start();
    expect(sync.getStatus()).toBe('offline');
    sync.update((p) => ({ ...p, xp: 5 }));
    expect(sync.getData().xp).toBe(5);
    expect(client).toBeTruthy();
  });
});

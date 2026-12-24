'use client';

import { content, dayOf, isoOf, today } from '@upskill/shared';
import type { Hackathon, HackathonInput, HackStatus, Job, JobInput, JobStatus } from '@upskill/shared';
import { useCallback, useEffect, useState } from 'react';
import { copy, Sheet, toast } from '@/components/ui';
import { ApiError, deleteHackathon, deleteJob, listHackathons, listJobs, saveHackathon, saveJob } from '@/lib/api';
import { fetchCached, readCache, writeCache } from '@/lib/cache';

const JOB_STATUS: JobStatus[] = ['Saved', 'Applied', 'OA', 'Interview', 'Offer', 'Rejected'];
const HACK_STATUS: HackStatus[] = ['Interested', 'Registered', 'Submitted', 'Result'];
const TONE: Record<string, string> = { Applied: 'b-p', OA: 'b-warn', Interview: 'b-warn', Offer: 'b-ok', Rejected: 'b-bad', Registered: 'b-p', Submitted: 'b-warn', Result: 'b-ok' };
const TABS = [['jobs', 'My tracker'], ['hacks', 'Hackathons'], ['tpl', 'Templates'], ['where', 'Where to look']] as const;
const dayNum = dayOf;
const iso = isoOf;
const nowDay = () => today();
const fail = (e: unknown) => toast(e instanceof ApiError ? e.message : 'Something went wrong');

const newJob = (): JobInput => ({ company: '', role: '', loc: 'Remote', status: 'Saved', link: '', referral: '', applied: '', follow: '', notes: '' });
const newHack = (): HackathonInput => ({ name: '', platform: '', status: 'Interested', deadline: '', team: '', link: '', notes: '' });

function ListSkeleton() {
  return (
    <div className="stack" style={{ padding: '4px 0' }} role="status" aria-label="Loading">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skel" style={{ height: 52, width: '100%' }} />
      ))}
    </div>
  );
}

export default function CareerPage() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('jobs');
  return (
    <>
      <h1>Career</h1>
      <div className="seg" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'jobs' && <Jobs />}
      {tab === 'hacks' && <Hackathons />}
      {tab === 'tpl' && (
        <div className="stack">
          {content.templates.map((t) => (
            <div className="card" key={t.title}>
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                <h2 className="ch" style={{ margin: 0 }}>{t.title}</h2>
                <button className="btn s" style={{ minHeight: 32 }} onClick={() => copy(t.text)}>Copy</button>
              </div>
              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: 13.5 }}>{t.text}</pre>
            </div>
          ))}
        </div>
      )}
      {tab === 'where' && (
        <>
          <div className="grid g2">
            {content.whereToLook.map((w) => (
              <div className="card" key={w.heading}>
                <h2 className="ch">{w.heading}</h2>
                <div className="list">
                  {w.items.map((i) => (
                    <a className="li" key={i.url} href={i.url} target="_blank" rel="noopener noreferrer">
                      <span className="mid"><span className="t">{i.name}</span></span>
                      <span className="chev">{'↗'}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="muted" style={{ marginTop: 12 }}>One good referral usually beats 20 cold applications. Save jobs during the week, then apply in one Sunday sprint.</p>
        </>
      )}
    </>
  );
}

function Jobs() {
  const [jobs, setJobs] = useState<Job[] | null>(() => readCache<Job[]>('jobs'));
  const [filter, setFilter] = useState<'All' | JobStatus>('All');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<{ id?: string; v: JobInput } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    fetchCached('jobs', listJobs)
      .then(setJobs)
      .catch((e) => {
        setJobs((prev) => prev ?? []);
        fail(e);
      });
  }, []);
  useEffect(load, [load]);

  const t = nowDay();
  const q = query.trim().toLowerCase();
  const list = (jobs ?? []).filter((j) => (filter === 'All' || j.status === filter) && (!q || [j.company, j.role, j.loc, j.referral].some((v) => v.toLowerCase().includes(q))));
  const week = (jobs ?? []).filter((j) => { const a = dayNum(j.applied); return a !== null && t - a < 7; }).length;
  const due = (j: Job) => { const f = dayNum(j.follow); return f !== null && f <= t && (j.status === 'Applied' || j.status === 'OA'); };

  const save = async () => {
    if (!editing || saving) return;
    if (!editing.v.company.trim() || !editing.v.role.trim()) { toast('Add a company and role'); return; }
    setSaving(true);
    try {
      const saved = await saveJob(editing.v, editing.id);
      setJobs((prev) => {
        const cur = prev ?? [];
        const next = editing.id ? cur.map((j) => (j.id === saved.id ? saved : j)) : [saved, ...cur];
        writeCache('jobs', next);
        return next;
      });
      setEditing(null);
      toast('Saved');
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteJob(id);
      setJobs((prev) => {
        const next = (prev ?? []).filter((j) => j.id !== id);
        writeCache('jobs', next);
        return next;
      });
      setEditing(null);
      toast('Deleted');
    } catch (e) {
      fail(e);
    }
  };

  const set = (patch: Partial<JobInput>) => setEditing((e) => (e ? { ...e, v: { ...e.v, ...patch } } : e));

  return (
    <>
      <div className="kpi" style={{ marginBottom: 14 }}>
        <div><b>{jobs ? `${week}/5` : '–'}</b><span>applied this week</span></div>
        <div><b>{jobs ? jobs.filter((j) => j.status !== 'Rejected' && j.status !== 'Offer').length : '–'}</b><span>active</span></div>
        <div><b>{jobs ? jobs.filter(due).length : '–'}</b><span>follow-ups due</span></div>
      </div>

      <div className="career-toolbar">
        <input type="search" aria-label="Search jobs" placeholder="Search company, role, location…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn p" onClick={() => setEditing({ v: newJob() })}>+ Add job</button>
      </div>

      <div className="seg career-filters" role="tablist" aria-label="Filter jobs by status">
        {(['All', ...JOB_STATUS] as const).map((x) => (
          <button key={x} role="tab" aria-selected={filter === x} className={filter === x ? 'on' : ''} onClick={() => setFilter(x)}>{x}</button>
        ))}
      </div>

      <div className="card">
        {jobs === null ? <ListSkeleton /> : list.length === 0 ? <div className="empty">No jobs yet. Save one as soon as you see it; apply in your Sunday sprint.</div> : (
          <div className="list">
            {list.map((j) => (
              <button className="li" key={j.id} onClick={() => setEditing({ id: j.id, v: { company: j.company, role: j.role, loc: j.loc, status: j.status, link: j.link, referral: j.referral, applied: j.applied, follow: j.follow, notes: j.notes } })}>
                <span className="mid"><span className="t">{j.company} {'·'} {j.role}</span><span className="s">{j.loc}{j.referral ? ' · referral' : ''}{j.applied ? ` · applied ${j.applied}` : ''}</span></span>
                {due(j) && <span className="badge b-bad">Follow up</span>}
                <span className={`badge ${TONE[j.status] ?? ''}`}>{j.status}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <Sheet title={editing.id ? 'Edit job' : 'Add job'} onClose={() => setEditing(null)}>
          <div className="field"><label htmlFor="jc">Company</label><input id="jc" value={editing.v.company} onChange={(e) => set({ company: e.target.value })} /></div>
          <div className="field"><label htmlFor="jr">Role</label><input id="jr" value={editing.v.role} onChange={(e) => set({ role: e.target.value })} /></div>
          <div className="f2">
            <div className="field"><label htmlFor="jl">Location</label><select id="jl" value={editing.v.loc} onChange={(e) => set({ loc: e.target.value })}>{['Remote', 'India', 'Hybrid', 'Other'].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div className="field"><label htmlFor="js">Status</label><select id="js" value={editing.v.status} onChange={(e) => { const status = e.target.value as JobStatus; set(status === 'Applied' ? { status, applied: editing.v.applied || iso(t), follow: editing.v.follow || iso(t + 7) } : { status }); }}>{JOB_STATUS.map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <div className="field"><label htmlFor="jk">Job link</label><input id="jk" type="url" value={editing.v.link} onChange={(e) => set({ link: e.target.value })} /></div>
          <div className="field"><label htmlFor="jf">Referral (person’s name, if any)</label><input id="jf" value={editing.v.referral} onChange={(e) => set({ referral: e.target.value })} /></div>
          <div className="f2">
            <div className="field"><label htmlFor="ja">Applied on</label><input id="ja" type="date" value={editing.v.applied} onChange={(e) => set({ applied: e.target.value })} /></div>
            <div className="field"><label htmlFor="jw">Follow up on</label><input id="jw" type="date" value={editing.v.follow} onChange={(e) => set({ follow: e.target.value })} /></div>
          </div>
          <div className="field"><label htmlFor="jn">Notes</label><textarea id="jn" style={{ minHeight: 84 }} value={editing.v.notes} onChange={(e) => set({ notes: e.target.value })} /></div>
          <div className="row sheet-actions">
            {editing.id && <button className="btn s" onClick={() => void remove(editing.id!)}>Delete</button>}
            <button className="btn p" style={{ flex: 1 }} disabled={saving} onClick={() => void save()}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Hackathons() {
  const [items, setItems] = useState<Hackathon[] | null>(() => readCache<Hackathon[]>('hackathons'));
  const [editing, setEditing] = useState<{ id?: string; v: HackathonInput } | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    fetchCached('hackathons', listHackathons)
      .then(setItems)
      .catch((e) => {
        setItems((prev) => prev ?? []);
        fail(e);
      });
  }, []);
  useEffect(load, [load]);

  const t = nowDay();
  const set = (patch: Partial<HackathonInput>) => setEditing((e) => (e ? { ...e, v: { ...e.v, ...patch } } : e));

  const save = async () => {
    if (!editing || saving) return;
    if (!editing.v.name.trim()) { toast('Add a name'); return; }
    setSaving(true);
    try {
      const saved = await saveHackathon(editing.v, editing.id);
      setItems((prev) => {
        const cur = prev ?? [];
        const next = editing.id ? cur.map((h) => (h.id === saved.id ? saved : h)) : [saved, ...cur];
        writeCache('hackathons', next);
        return next;
      });
      setEditing(null);
      toast('Saved');
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteHackathon(id);
      setItems((prev) => {
        const next = (prev ?? []).filter((h) => h.id !== id);
        writeCache('hackathons', next);
        return next;
      });
      setEditing(null);
      toast('Deleted');
    } catch (e) {
      fail(e);
    }
  };

  return (
    <>
      <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 10 }}>
        <button className="btn p" onClick={() => setEditing({ v: newHack() })}>+ Add hackathon</button>
      </div>
      <div className="card">
        {items === null ? <ListSkeleton /> : items.length === 0 ? <div className="empty">No hackathons yet. Check Devfolio and Unstop on review Sundays.</div> : (
          <div className="list">
            {items.map((h) => {
              const d = dayNum(h.deadline);
              const left = d !== null ? d - t : null;
              return (
                <button className="li" key={h.id} onClick={() => setEditing({ id: h.id, v: { name: h.name, platform: h.platform, status: h.status, deadline: h.deadline, team: h.team, link: h.link, notes: h.notes } })}>
                  <span className="mid"><span className="t">{h.name}</span><span className="s">{h.platform}{h.deadline ? ` · deadline ${h.deadline}` : ''}</span></span>
                  {left !== null && left >= 0 && left <= 7 && h.status !== 'Result' && <span className="badge b-warn">{left}d left</span>}
                  <span className={`badge ${TONE[h.status] ?? ''}`}>{h.status}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {editing && (
        <Sheet title={editing.id ? 'Edit hackathon' : 'Add hackathon'} onClose={() => setEditing(null)}>
          <div className="field"><label htmlFor="hn">Name</label><input id="hn" value={editing.v.name} onChange={(e) => set({ name: e.target.value })} /></div>
          <div className="f2">
            <div className="field"><label htmlFor="hp">Platform</label><input id="hp" value={editing.v.platform} onChange={(e) => set({ platform: e.target.value })} /></div>
            <div className="field"><label htmlFor="hs">Status</label><select id="hs" value={editing.v.status} onChange={(e) => set({ status: e.target.value as HackStatus })}>{HACK_STATUS.map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <div className="f2">
            <div className="field"><label htmlFor="hd">Deadline</label><input id="hd" type="date" value={editing.v.deadline} onChange={(e) => set({ deadline: e.target.value })} /></div>
            <div className="field"><label htmlFor="ht">Team</label><input id="ht" value={editing.v.team} onChange={(e) => set({ team: e.target.value })} /></div>
          </div>
          <div className="field"><label htmlFor="hk">Link</label><input id="hk" type="url" value={editing.v.link} onChange={(e) => set({ link: e.target.value })} /></div>
          <div className="field"><label htmlFor="hno">Notes</label><textarea id="hno" style={{ minHeight: 84 }} value={editing.v.notes} onChange={(e) => set({ notes: e.target.value })} /></div>
          <div className="row sheet-actions">
            {editing.id && <button className="btn s" onClick={() => void remove(editing.id!)}>Delete</button>}
            <button className="btn p" style={{ flex: 1 }} disabled={saving} onClick={() => void save()}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

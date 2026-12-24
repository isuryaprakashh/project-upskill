'use client';

import { useEffect, useMemo, useState } from 'react';
import { copy, toast } from '@/components/ui';
import { updateProgress, useProgress, useSyncStatus } from '@/lib/progress';

const PREFIX = 'np:';
const DEFAULT_KEY = 'np:scratch';
const MAX_LEN = 6000;

interface NoteEntry {
  key: string;
  title: string;
  body: string;
}

function parseNote(key: string, raw: string): NoteEntry {
  const nl = raw.indexOf('\n');
  if (raw.startsWith('# ') && nl !== -1) {
    return { key, title: raw.slice(2, nl).trim() || 'Untitled note', body: raw.slice(nl + 1) };
  }
  if (raw.startsWith('# ')) {
    return { key, title: raw.slice(2).trim() || 'Untitled note', body: '' };
  }
  const firstLine = raw.trim().split('\n')[0]?.slice(0, 40) ?? '';
  return { key, title: key === DEFAULT_KEY ? (firstLine || 'Scratchpad') : (firstLine || 'Untitled note'), body: raw };
}

function serializeNote(title: string, body: string): string {
  const safeTitle = title.replace(/\r?\n/g, ' ').trim();
  const full = safeTitle ? `# ${safeTitle}\n${body}` : body;
  return full.slice(0, MAX_LEN);
}

export default function NotepadPage() {
  const progress = useProgress();
  const sync = useSyncStatus();
  const [activeKey, setActiveKey] = useState<string>(DEFAULT_KEY);
  const [search, setSearch] = useState('');

  const notes = useMemo(() => {
    const entries = Object.entries(progress.notes ?? {})
      .filter(([k]) => k.startsWith(PREFIX))
      .map(([k, v]) => parseNote(k, v ?? ''));
    if (!entries.some((n) => n.key === DEFAULT_KEY)) {
      entries.unshift({ key: DEFAULT_KEY, title: 'Scratchpad', body: '' });
    }
    const q = search.trim().toLowerCase();
    return entries
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => (a.key === DEFAULT_KEY ? -1 : b.key === DEFAULT_KEY ? 1 : a.key.localeCompare(b.key)));
  }, [progress.notes, search]);

  const activeRaw = progress.notes?.[activeKey] ?? '';
  const active = useMemo(() => parseNote(activeKey, activeRaw), [activeKey, activeRaw]);

  useEffect(() => {
    if (activeKey !== DEFAULT_KEY && !(activeKey in (progress.notes ?? {}))) {
      setActiveKey(DEFAULT_KEY);
    }
  }, [activeKey, progress.notes]);

  const save = (title: string, body: string) => {
    const nextVal = serializeNote(title, body);
    updateProgress((cur) => ({
      ...cur,
      notes: { ...cur.notes, [activeKey]: nextVal },
    }));
  };

  const createNote = () => {
    const key = `${PREFIX}${Date.now()}`;
    updateProgress((cur) => ({
      ...cur,
      notes: { ...cur.notes, [key]: '# New note\n' },
    }));
    setActiveKey(key);
    setSearch('');
  };

  const deleteNote = () => {
    if (activeKey === DEFAULT_KEY) {
      updateProgress((cur) => ({ ...cur, notes: { ...cur.notes, [DEFAULT_KEY]: '' } }));
      toast('Scratchpad cleared');
      return;
    }
    updateProgress((cur) => {
      const nextNotes = { ...cur.notes };
      delete nextNotes[activeKey];
      return { ...cur, notes: nextNotes };
    });
    setActiveKey(DEFAULT_KEY);
    toast('Note deleted');
  };

  const chars = activeRaw.length;
  const words = active.body.trim() ? active.body.trim().split(/\s+/).length : 0;
  const syncLabel = sync === 'saved' ? 'Saved & synced' : sync === 'syncing' ? 'Saving…' : 'Saved offline';

  return (
    <div className="notepad-page">
      <div className="phead">
        <div>
          <h1>Notepad</h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>Quick notes, ideas, and interview prep. Auto-saved across all your devices.</p>
        </div>
        <button className="btn p" onClick={createNote}>+ New note</button>
      </div>

      <div className="notepad-grid">
        <aside className="card notepad-side" aria-label="Saved notes">
          <input
            type="search"
            aria-label="Search notes"
            placeholder="Search notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ marginBottom: 10 }}
          />
          <div className="list">
            {notes.length === 0 ? (
              <p className="muted" style={{ padding: '8px 4px', margin: 0 }}>No matching notes.</p>
            ) : (
              notes.map((n) => (
                <button
                  key={n.key}
                  className={'np-item' + (n.key === activeKey ? ' on' : '')}
                  onClick={() => setActiveKey(n.key)}
                >
                  <b>{n.title || 'Untitled note'}</b>
                  <span>{n.body.trim().split('\n')[0]?.slice(0, 48) || 'Empty note'}</span>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className="card notepad-editor" aria-label="Note editor">
          <div className="row" style={{ justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <input
              aria-label="Note title"
              className="np-title"
              placeholder="Note title"
              value={active.title}
              onChange={(e) => save(e.target.value, active.body)}
            />
            <span className="badge" aria-live="polite">{syncLabel}</span>
          </div>
          <textarea
            aria-label="Note content"
            className="np-body"
            placeholder="Start typing…"
            value={active.body}
            onChange={(e) => save(active.title, e.target.value)}
          />
          <div className="row np-foot">
            <span className="muted">{words} word{words === 1 ? '' : 's'} · {chars}/{MAX_LEN} chars</span>
            <div className="row" style={{ gap: 8 }}>
              <button className="btn s" style={{ minHeight: 34 }} onClick={() => void copy(active.body || active.title)}>Copy</button>
              <button className="btn s" style={{ minHeight: 34, color: 'var(--bad)' }} onClick={deleteNote}>
                {activeKey === DEFAULT_KEY ? 'Clear' : 'Delete'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

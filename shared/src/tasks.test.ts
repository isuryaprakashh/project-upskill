import { describe, expect, it } from 'vitest';
import { ensureDailyOccurrences, getBacklog, mergeTaskState, replaceDsaSuggestion, suggestDsaProblem } from './tasks';

const daily = [
  { id: 'system-design', title: 'System Design', kind: 'system_design' as const, recurrence: 'daily' as const, active: true },
  { id: 'dsa', title: 'DSA Practice', kind: 'dsa' as const, recurrence: 'daily' as const, active: true },
];

describe('Project Upskill 3.0 task rules', () => {
  it('creates the two daily occurrences once and preserves existing state', () => {
    const first = ensureDailyOccurrences('2026-12-24', daily, []);
    expect(first).toHaveLength(2);
    const completed = { ...first[0], status: 'completed' as const, completedAt: '2026-12-24T09:00:00Z' };
    const second = ensureDailyOccurrences('2026-12-24', daily, [completed]);
    expect(second).toHaveLength(2);
    expect(second[0].status).toBe('completed');
  });

  it('creates a separate occurrence for each date', () => {
    const yesterday = ensureDailyOccurrences('2026-12-23', daily, []);
    const today = ensureDailyOccurrences('2026-12-24', daily, yesterday);
    expect(today).toHaveLength(4);
    expect(getBacklog(today)).toHaveLength(4);
  });

  it('includes every incomplete occurrence and excludes completed items', () => {
    const items = [
      { id: 'a', definitionId: 'a', dueDate: '2026-12-22', status: 'missed' as const },
      { id: 'b', definitionId: 'b', dueDate: '2026-12-23', status: 'pending' as const },
      { id: 'c', definitionId: 'c', dueDate: '2026-12-24', status: 'completed' as const },
    ];
    expect(getBacklog(items).map((x) => x.id)).toEqual(['a', 'b']);
  });

  it('merges tasks from two devices without losing completed state or a manual selection', () => {
    const base = { definitions: [{ id: 'daily-dsa', title: 'DSA', kind: 'dsa' as const, recurrence: 'daily' as const, active: true }], occurrences: [
      { id: 'daily-dsa:2026-12-24', definitionId: 'daily-dsa', dueDate: '2026-12-24', status: 'pending' as const },
    ] };
    const remote = { definitions: [{ ...base.definitions[0], title: 'Daily DSA' }], occurrences: [
      { ...base.occurrences[0], status: 'completed' as const, completedAt: '2026-12-24T09:00:00Z' },
    ] };
    const local = { definitions: base.definitions, occurrences: [
      { ...base.occurrences[0], contentRef: 'two-sum', selectedBy: 'user' as const },
      { id: 'custom:2026-12-24', definitionId: 'custom', dueDate: '2026-12-24', status: 'pending' as const },
    ] };
    const merged = mergeTaskState(local, remote);
    expect(merged.occurrences).toHaveLength(2);
    expect(merged.occurrences.find(x => x.id === base.occurrences[0].id)).toMatchObject({
      status: 'completed', contentRef: 'two-sum', selectedBy: 'user',
    });
    expect(mergeTaskState(merged, remote)).toEqual(merged);
  });

  it('suggests the first unsolved problem and preserves an existing daily choice', () => {
    expect(suggestDsaProblem(['p1', 'p2'], new Set(['p1']))).toBe('p2');
    expect(suggestDsaProblem(['p1', 'p2'], new Set(['p1']), 'p1')).toBe('p1');
  });

  it('allows replacing only with a curated unsolved problem', () => {
    expect(replaceDsaSuggestion(['p1', 'p2'], new Set(['p1']), 'p2')).toBe('p2');
    expect(() => replaceDsaSuggestion(['p1', 'p2'], new Set(['p1']), 'p1')).toThrow();
    expect(() => replaceDsaSuggestion(['p1'], new Set(), 'other')).toThrow();
  });
});

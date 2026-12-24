/** Deterministic Project Upskill 3.0 task rules. Dates are calendar dates in the user's timezone (YYYY-MM-DD). */
import type { TaskDefinition, TaskOccurrence, TaskState } from './types';
export type { TaskDefinition, TaskOccurrence, TaskState } from './types';

export const emptyTaskState = (): TaskState => ({ definitions: [], occurrences: [] });

/** Merge task state from two devices. Completed occurrences win; user-selected content is retained. */
export function mergeTaskState(a: TaskState | undefined, b: TaskState | undefined): TaskState {
  const left = a ?? emptyTaskState(), right = b ?? emptyTaskState();
  const definitions = new Map<string, TaskDefinition>();
  for (const item of right.definitions) definitions.set(item.id, item);
  for (const item of left.definitions) definitions.set(item.id, item);
  const occurrences = new Map<string, TaskOccurrence>();
  for (const item of right.occurrences) occurrences.set(item.id, item);
  for (const item of left.occurrences) {
    const other = occurrences.get(item.id);
    if (!other || item.status === 'completed' || other.status !== 'completed') {
      occurrences.set(item.id, {
        ...other, ...item,
        status: item.status === 'completed' || other?.status === 'completed' ? 'completed' : item.status,
        completedAt: item.completedAt ?? other?.completedAt,
        contentRef: item.selectedBy === 'user' ? item.contentRef : other?.selectedBy === 'user' ? other.contentRef : item.contentRef ?? other?.contentRef,
        selectedBy: item.selectedBy === 'user' || other?.selectedBy === 'user' ? 'user' : item.selectedBy ?? other?.selectedBy,
      });
    }
  }
  return { definitions: [...definitions.values()], occurrences: [...occurrences.values()] };
}
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
const weekdayOf = (date: string) => new Date(`${date}T12:00:00.000Z`).getUTCDay();
export const occurrenceId = (definitionId: string, dueDate: string) => `${definitionId}:${dueDate}`;

/** Returns today's expected occurrences without changing existing completion or selection state. */
export function ensureDailyOccurrences(
  date: string,
  definitions: TaskDefinition[],
  existing: TaskOccurrence[],
): TaskOccurrence[] {
  if (!validDate(date)) throw new Error('date must be YYYY-MM-DD');
  const byId = new Map(existing.map((item) => [item.id, item]));
  const expected = definitions.filter((d) => {
    if (!d.active) return false;
    if (d.recurrence === 'daily') return true;
    if (d.recurrence === 'weekly') return (d.weekdays ?? []).includes(weekdayOf(date));
    return d.dueDate === date;
  });
  const additions = expected
    .filter((d) => !byId.has(occurrenceId(d.id, date)))
    .map((d): TaskOccurrence => ({
      id: occurrenceId(d.id, date),
      definitionId: d.id,
      dueDate: date,
      status: 'pending',
      ...(d.kind === 'dsa' ? { selectedBy: 'system' as const } : {}),
    }));
  return [...existing, ...additions];
}

/** Every incomplete occurrence belongs in the backlog; missed habits remain tied to their original date. */
export function getBacklog(occurrences: TaskOccurrence[]): TaskOccurrence[] {
  return occurrences
    .filter((item) => item.status !== 'completed')
    .slice()
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id.localeCompare(b.id));
}

/** The chosen problem for a date is stable once recorded; otherwise suggest the first unsolved catalogue item. */
export function suggestDsaProblem(
  catalogueIds: string[],
  solvedIds: ReadonlySet<string>,
  selectedForDate?: string,
): string | null {
  if (selectedForDate) return selectedForDate;
  return catalogueIds.find((id) => !solvedIds.has(id)) ?? null;
}

/** Manual replacement only accepts a known, unsolved catalogue item. */
export function replaceDsaSuggestion(
  catalogueIds: string[],
  solvedIds: ReadonlySet<string>,
  replacementId: string,
): string {
  if (!catalogueIds.includes(replacementId)) throw new Error('Problem is not in the curated catalogue');
  if (solvedIds.has(replacementId)) throw new Error('Problem has already been solved');
  return replacementId;
}

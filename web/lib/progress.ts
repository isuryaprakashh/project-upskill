import { createProgressSync, mergeTaskState } from '@upskill/shared';
import { useSyncExternalStore } from 'react';
import { browserStore, client } from './api';

const sync = createProgressSync({ client, store: browserStore });
const LEGACY_TASKS_KEY = 'upskill-v3-tasks';
let starting: Promise<void> | null = null;

export function startProgress() {
  starting ??= (async () => {
    await sync.start();
    if (typeof window === 'undefined') return;
    // Migrate the former browser-only task list into the account's synced progress.
    try {
      const raw = localStorage.getItem(LEGACY_TASKS_KEY);
      if (raw) {
        const legacy = JSON.parse(raw);
        if (legacy && Array.isArray(legacy.definitions) && Array.isArray(legacy.occurrences)) {
          sync.update((p) => ({ ...p, tasks: mergeTaskState(legacy, p.tasks) }));
          await sync.flush();
          if (sync.getStatus() === 'saved') localStorage.removeItem(LEGACY_TASKS_KEY);
        }
      }
    } catch { /* keep the old copy if migration or sync fails */ }
  })().finally(() => { starting = null; });
  return starting;
}

export const { update: updateProgress, retry: retrySync, flush: flushProgress, reset: resetProgress } = sync;
export const getProgressData = sync.getData;
export const useProgress = () => useSyncExternalStore(sync.subscribe, sync.getData, sync.getData);
export const useSyncStatus = () => useSyncExternalStore(sync.subscribe, sync.getStatus, sync.getStatus);

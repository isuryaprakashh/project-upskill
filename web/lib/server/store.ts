import { getServerConfig } from './config';
import { MemoryStore } from './memory';
import { MongoStore } from './mongo';
import type { Store } from './types';

const g = globalThis as typeof globalThis & { __upskillMemoryStore?: MemoryStore };

export async function getStore(): Promise<Store> {
  const cfg = getServerConfig();
  if (cfg.store === 'memory') {
    g.__upskillMemoryStore ??= new MemoryStore();
    return g.__upskillMemoryStore;
  }
  return MongoStore.connect(cfg.mongoUri, cfg.mongoDb);
}

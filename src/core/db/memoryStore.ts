import type { Visit } from '../../features/visits/types';
import type { VisitStore } from './store';

/** In-memory store with the same behaviour as the SQLite one. Used by tests. */
export function createMemoryStore(seed: Visit[] = []): VisitStore & { all(): Visit[] } {
  const rows = new Map<string, Visit>(seed.map((v) => [v.id, { ...v }]));

  return {
    all: () => [...rows.values()].map((v) => ({ ...v })),
    async init() {},
    async insert(visit) {
      rows.set(visit.id, { ...visit });
    },
    async listSince(sinceMs) {
      return [...rows.values()]
        .filter((v) => v.createdAt >= sinceMs)
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((v) => ({ ...v }));
    },
    async listDue(nowMs) {
      return [...rows.values()]
        .filter((v) => v.syncStatus === 'pending' && v.nextAttemptAt <= nowMs)
        .sort((a, b) => a.createdAt - b.createdAt)
        .map((v) => ({ ...v }));
    },
    async countUnsynced() {
      return [...rows.values()].filter((v) => v.syncStatus !== 'synced').length;
    },
    async nextDueAt() {
      const due = [...rows.values()]
        .filter((v) => v.syncStatus === 'pending')
        .map((v) => v.nextAttemptAt);
      return due.length ? Math.min(...due) : null;
    },
    async update(id, patch) {
      const row = rows.get(id);
      if (row) rows.set(id, { ...row, ...patch });
    },
    async resetSyncing() {
      for (const [id, v] of rows) {
        if (v.syncStatus === 'syncing') rows.set(id, { ...v, syncStatus: 'pending' });
      }
    },
  };
}

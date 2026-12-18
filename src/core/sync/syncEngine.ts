import type { VisitApi } from '../api/fakeApi';
import type { VisitStore } from '../db/store';
import { backoffDelay } from './backoff';

export interface SyncEngineDeps {
  store: VisitStore;
  api: VisitApi;
  now?: () => number;
  random?: () => number;
  /** Called after every status change so the UI can refresh. */
  onChange?: () => void;
}

export interface SyncResult {
  sent: number;
  failed: number;
}

export interface SyncOptions {
  /** Ignore backoff and try every pending visit now (user pulled to refresh, network came back). */
  force?: boolean;
}

/**
 * Sends pending visits to the server, one at a time, oldest first.
 *
 * - Only one run at a time. A call during a run is remembered and runs once more
 *   afterwards, so a visit saved mid-run is never left waiting for the next trigger.
 * - A failed visit stays 'pending' with a growing delay before the next try.
 * - Nothing here ever deletes a visit.
 */
export function createSyncEngine(deps: SyncEngineDeps) {
  const { store, api } = deps;
  const now = deps.now ?? Date.now;
  const onChange = deps.onChange ?? (() => {});

  let running: Promise<SyncResult> | null = null;
  let rerunRequested = false;
  let rerunForce = false;

  async function runOnce(force: boolean): Promise<SyncResult> {
    const due = await store.listDue(force ? Number.POSITIVE_INFINITY : now());
    const result: SyncResult = { sent: 0, failed: 0 };

    for (const visit of due) {
      await store.update(visit.id, { syncStatus: 'syncing' });
      onChange();
      try {
        await api.postVisit(visit);
        await store.update(visit.id, { syncStatus: 'synced', lastError: null });
        result.sent++;
      } catch (err) {
        const attempts = visit.attempts + 1;
        await store.update(visit.id, {
          syncStatus: 'pending',
          attempts,
          nextAttemptAt: now() + backoffDelay(attempts, deps.random),
          lastError: err instanceof Error ? err.message : String(err),
        });
        result.failed++;
      }
      onChange();
    }
    return result;
  }

  async function loop(force: boolean): Promise<SyncResult> {
    const total: SyncResult = { sent: 0, failed: 0 };
    let nextForce = force;
    do {
      rerunRequested = false;
      rerunForce = false;
      const r = await runOnce(nextForce);
      total.sent += r.sent;
      total.failed += r.failed;
      nextForce = rerunForce;
    } while (rerunRequested);
    return total;
  }

  return {
    /** Call on app start: recovers visits stuck mid-send if the app was killed. */
    async start() {
      await store.resetSyncing();
      onChange();
    },

    sync(opts: SyncOptions = {}): Promise<SyncResult> {
      if (running) {
        rerunRequested = true;
        rerunForce = rerunForce || !!opts.force;
        return running;
      }
      running = loop(!!opts.force).finally(() => {
        running = null;
        onChange(); // lets the UI drop its "Sending..." state
      });
      return running;
    },

    isRunning: () => running !== null,
  };
}

export type SyncEngine = ReturnType<typeof createSyncEngine>;

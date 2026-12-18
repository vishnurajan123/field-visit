import type { Visit } from '../../features/visits/types';

/**
 * Everything the app and the sync engine need from storage.
 * The app uses SQLite; tests use the in-memory version.
 */
export interface VisitStore {
  init(): Promise<void>;
  insert(visit: Visit): Promise<void>;
  /** Visits created at or after `sinceMs`, newest first. */
  listSince(sinceMs: number): Promise<Visit[]>;
  /** Pending visits that are due for a sync attempt, oldest first. */
  listDue(nowMs: number): Promise<Visit[]>;
  countUnsynced(): Promise<number>;
  /** Earliest nextAttemptAt among pending visits, or null if none. */
  nextDueAt(): Promise<number | null>;
  update(id: string, patch: Partial<Omit<Visit, 'id'>>): Promise<void>;
  /** Crash recovery: anything stuck in 'syncing' goes back to 'pending'. */
  resetSyncing(): Promise<void>;
}

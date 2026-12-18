import * as SQLite from 'expo-sqlite';
import type { Visit } from '../../features/visits/types';
import type { VisitStore } from './store';

/** Row shape in SQLite (snake_case columns). */
interface Row {
  id: string;
  shop_name: string;
  outcome: Visit['outcome'];
  note: string;
  photo_uri: string | null;
  created_at: number;
  sync_status: Visit['syncStatus'];
  attempts: number;
  next_attempt_at: number;
  last_error: string | null;
}

const COLUMNS: Record<keyof Omit<Visit, 'id'>, keyof Row> = {
  shopName: 'shop_name',
  outcome: 'outcome',
  note: 'note',
  photoUri: 'photo_uri',
  createdAt: 'created_at',
  syncStatus: 'sync_status',
  attempts: 'attempts',
  nextAttemptAt: 'next_attempt_at',
  lastError: 'last_error',
};

const toVisit = (r: Row): Visit => ({
  id: r.id,
  shopName: r.shop_name,
  outcome: r.outcome,
  note: r.note,
  photoUri: r.photo_uri,
  createdAt: r.created_at,
  syncStatus: r.sync_status,
  attempts: r.attempts,
  nextAttemptAt: r.next_attempt_at,
  lastError: r.last_error,
});

export function createSqliteStore(dbName = 'visits.db'): VisitStore {
  let db: SQLite.SQLiteDatabase | null = null;

  const conn = () => {
    if (!db) throw new Error('VisitStore used before init()');
    return db;
  };

  return {
    async init() {
      if (db) return;
      db = await SQLite.openDatabaseAsync(dbName);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS visits (
          id TEXT PRIMARY KEY NOT NULL,
          shop_name TEXT NOT NULL,
          outcome TEXT NOT NULL,
          note TEXT NOT NULL DEFAULT '',
          photo_uri TEXT,
          created_at INTEGER NOT NULL,
          sync_status TEXT NOT NULL,
          attempts INTEGER NOT NULL DEFAULT 0,
          next_attempt_at INTEGER NOT NULL,
          last_error TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_visits_created ON visits (created_at);
        CREATE INDEX IF NOT EXISTS idx_visits_sync ON visits (sync_status, next_attempt_at);
      `);
    },

    async insert(v) {
      await conn().runAsync(
        `INSERT INTO visits (id, shop_name, outcome, note, photo_uri, created_at, sync_status, attempts, next_attempt_at, last_error)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        v.id, v.shopName, v.outcome, v.note, v.photoUri, v.createdAt, v.syncStatus, v.attempts, v.nextAttemptAt, v.lastError,
      );
    },

    async listSince(sinceMs) {
      const rows = await conn().getAllAsync<Row>(
        'SELECT * FROM visits WHERE created_at >= ? ORDER BY created_at DESC',
        sinceMs,
      );
      return rows.map(toVisit);
    },

    async listDue(nowMs) {
      // POSITIVE_INFINITY can't be bound as a SQLite integer; use the max safe value instead.
      const bound = Number.isFinite(nowMs) ? nowMs : Number.MAX_SAFE_INTEGER;
      const rows = await conn().getAllAsync<Row>(
        `SELECT * FROM visits WHERE sync_status = 'pending' AND next_attempt_at <= ? ORDER BY created_at ASC`,
        bound,
      );
      return rows.map(toVisit);
    },

    async countUnsynced() {
      const r = await conn().getFirstAsync<{ n: number }>(
        `SELECT COUNT(*) AS n FROM visits WHERE sync_status != 'synced'`,
      );
      return r?.n ?? 0;
    },

    async nextDueAt() {
      const r = await conn().getFirstAsync<{ t: number | null }>(
        `SELECT MIN(next_attempt_at) AS t FROM visits WHERE sync_status = 'pending'`,
      );
      return r?.t ?? null;
    },

    async update(id, patch) {
      const keys = Object.keys(patch) as (keyof typeof COLUMNS)[];
      if (keys.length === 0) return;
      // Column names come from the fixed COLUMNS map, never from input; values are bound.
      const sets = keys.map((k) => `${COLUMNS[k]} = ?`).join(', ');
      const values = keys.map((k) => patch[k] ?? null) as SQLite.SQLiteBindValue[];
      await conn().runAsync(`UPDATE visits SET ${sets} WHERE id = ?`, ...values, id);
    },

    async resetSyncing() {
      await conn().runAsync(`UPDATE visits SET sync_status = 'pending' WHERE sync_status = 'syncing'`);
    },
  };
}

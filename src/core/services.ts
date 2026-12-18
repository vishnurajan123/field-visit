import { createFakeApi } from './api/fakeApi';
import { createSqliteStore } from './db/sqliteStore';
import { createChangeEmitter } from './events';
import { createSyncScheduler } from './sync/scheduler';
import { createSyncEngine } from './sync/syncEngine';

/** The app's single instances, wired together once. Tests build their own instead. */
export const store = createSqliteStore();
export const api = createFakeApi();
export const changes = createChangeEmitter();
export const engine = createSyncEngine({ store, api, onChange: changes.emit });
export const scheduler = createSyncScheduler({ engine, store });

export async function startServices() {
  await store.init();
  await engine.start();
  await scheduler.start();
}

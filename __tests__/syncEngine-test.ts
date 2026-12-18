import { createFakeApi } from '../src/core/api/fakeApi';
import { createMemoryStore } from '../src/core/db/memoryStore';
import { createSyncEngine } from '../src/core/sync/syncEngine';
import type { Visit } from '../src/features/visits/types';

const T0 = 1_700_000_000_000;

function visit(id: string, overrides: Partial<Visit> = {}): Visit {
  return {
    id,
    shopName: `Shop ${id}`,
    outcome: 'order',
    note: '',
    photoUri: null,
    createdAt: T0,
    syncStatus: 'pending',
    attempts: 0,
    nextAttemptAt: T0,
    lastError: null,
    ...overrides,
  };
}

/** Everything a test needs, with a clock it controls and no real waiting. */
function setup(seed: Visit[]) {
  let clock = T0;
  const store = createMemoryStore(seed);
  const api = createFakeApi({ latencyMs: 0, random: () => 0.5, sleep: async () => {} });
  const engine = createSyncEngine({ store, api, now: () => clock, random: () => 0 });
  return {
    store,
    api,
    engine,
    advance: (ms: number) => {
      clock += ms;
    },
    get: (id: string) => store.all().find((v) => v.id === id)!,
  };
}

describe('sync engine', () => {
  test('online: a pending visit becomes synced', async () => {
    const t = setup([visit('a')]);

    const result = await t.engine.sync();

    expect(result).toEqual({ sent: 1, failed: 0 });
    expect(t.get('a').syncStatus).toBe('synced');
    expect(t.api.receivedCount()).toBe(1);
  });

  test('offline: the visit is kept, retried after backoff, then synced', async () => {
    const t = setup([visit('a')]);
    t.api.settings.offline = true;

    await t.engine.sync();
    let a = t.get('a');
    expect(a.syncStatus).toBe('pending');
    expect(a.attempts).toBe(1);
    expect(a.lastError).toBe('No signal');
    expect(a.nextAttemptAt).toBe(T0 + 2_000);

    // Signal is back, but the backoff has not passed: nothing is sent yet.
    t.api.settings.offline = false;
    t.advance(1_000);
    expect(await t.engine.sync()).toEqual({ sent: 0, failed: 0 });
    expect(t.get('a').syncStatus).toBe('pending');

    // After the backoff it goes through.
    t.advance(1_000);
    expect(await t.engine.sync()).toEqual({ sent: 1, failed: 0 });
    a = t.get('a');
    expect(a.syncStatus).toBe('synced');
    expect(a.lastError).toBeNull();
  });

  test('force sync ignores backoff (pull to refresh, network came back)', async () => {
    const t = setup([visit('a', { attempts: 3, nextAttemptAt: T0 + 60_000 })]);

    expect(await t.engine.sync()).toEqual({ sent: 0, failed: 0 });
    expect(await t.engine.sync({ force: true })).toEqual({ sent: 1, failed: 0 });
  });

  test('lost response: server stored it but the phone saw an error; retry makes no duplicate', async () => {
    const t = setup([visit('a')]);
    let first = true;
    const flakyApi = {
      async postVisit(v: Visit) {
        await t.api.postVisit(v); // server stores it...
        if (first) {
          first = false;
          throw new Error('Connection dropped'); // ...but the reply never arrives
        }
      },
    };
    const engine = createSyncEngine({ store: t.store, api: flakyApi, random: () => 0 });

    await engine.sync();
    expect(t.get('a').syncStatus).toBe('pending');

    await engine.sync({ force: true });
    expect(t.get('a').syncStatus).toBe('synced');
    expect(t.api.requestsFor('a')).toBe(2); // it was sent twice...
    expect(t.api.receivedCount()).toBe(1); // ...but the server holds one visit
  });

  test('two sync calls at once send each visit only once', async () => {
    const t = setup([visit('a'), visit('b')]);
    const post = jest.spyOn(t.api, 'postVisit');

    await Promise.all([t.engine.sync(), t.engine.sync(), t.engine.sync()]);

    expect(post).toHaveBeenCalledTimes(2);
    expect(t.store.all().every((v) => v.syncStatus === 'synced')).toBe(true);
  });

  test('a visit saved during a sync run is picked up without another trigger', async () => {
    const t = setup([visit('a')]);
    let release!: () => void;
    let markStarted!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const aInFlight = new Promise<void>((r) => (markStarted = r));
    const slowApi = {
      async postVisit(v: Visit) {
        if (v.id === 'a') {
          markStarted();
          await gate;
        }
        await t.api.postVisit(v);
      },
    };
    const engine = createSyncEngine({ store: t.store, api: slowApi, now: () => T0 });

    const run = engine.sync();
    await aInFlight; // the run has already read its list of due visits
    await t.store.insert(visit('b'));
    engine.sync(); // e.g. the save button's trigger, arriving mid-run
    release();
    await run;

    expect(t.get('b').syncStatus).toBe('synced');
  });

  test('app killed mid-send: start() puts stuck visits back in the queue', async () => {
    const t = setup([visit('a', { syncStatus: 'syncing' })]);

    await t.engine.start();
    expect(t.get('a').syncStatus).toBe('pending');

    await t.engine.sync();
    expect(t.get('a').syncStatus).toBe('synced');
  });

  test('random server failures: every visit gets through eventually, none lost or duplicated', async () => {
    const seed = Array.from({ length: 20 }, (_, i) => visit(`v${i}`, { createdAt: T0 + i }));
    let clock = T0;
    const store = createMemoryStore(seed);
    let n = 0;
    // Deterministic "random": fails roughly 2 out of 3 requests.
    const api = createFakeApi({ latencyMs: 0, failureRate: 0.66, random: () => (n++ % 3) / 3, sleep: async () => {} });
    const engine = createSyncEngine({ store, api, now: () => clock, random: () => 0 });

    for (let i = 0; i < 50 && store.all().some((v) => v.syncStatus !== 'synced'); i++) {
      await engine.sync();
      clock += 60_000;
    }

    expect(store.all().filter((v) => v.syncStatus === 'synced')).toHaveLength(20);
    expect(api.receivedCount()).toBe(20);
  });
});

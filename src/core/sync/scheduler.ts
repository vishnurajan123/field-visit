import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';
import type { VisitStore } from '../db/store';
import type { SyncEngine } from './syncEngine';

const SAFETY_NET_MS = 30_000;

/**
 * Decides WHEN to sync. The engine decides WHAT to send.
 *
 * Triggers:
 * - right after a visit is saved (requestSync)
 * - when the network comes back (forced: backoff no longer means anything)
 * - when the app returns to the foreground
 * - when the earliest retry is due (timer set from the store)
 * - every 30s as a safety net
 *
 * While the phone reports no connection we don't try at all, so retries
 * aren't used up in a tunnel. Visits just wait, safe in SQLite.
 */
export function createSyncScheduler({ engine, store }: { engine: SyncEngine; store: VisitStore }) {
  let connected = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = true;
  const cleanups: (() => void)[] = [];

  async function scheduleNext() {
    clearTimeout(timer);
    if (stopped) return;
    const next = await store.nextDueAt();
    if (next == null || stopped) return;
    clearTimeout(timer);
    timer = setTimeout(() => void requestSync(), Math.max(next - Date.now(), 500));
  }

  async function requestSync(force = false) {
    if (stopped || !connected) return;
    try {
      await engine.sync({ force });
    } finally {
      await scheduleNext();
    }
  }

  return {
    isConnected: () => connected,

    requestSync,

    async start() {
      stopped = false;
      const state = await NetInfo.fetch();
      connected = state.isConnected !== false;

      cleanups.push(
        NetInfo.addEventListener((s) => {
          const was = connected;
          connected = s.isConnected !== false;
          if (!was && connected) void requestSync(true);
        }),
      );

      const appSub = AppState.addEventListener('change', (s) => {
        if (s === 'active') void requestSync();
      });
      cleanups.push(() => appSub.remove());

      const interval = setInterval(() => void requestSync(), SAFETY_NET_MS);
      cleanups.push(() => clearInterval(interval));

      await requestSync();
    },

    stop() {
      stopped = true;
      clearTimeout(timer);
      cleanups.splice(0).forEach((fn) => fn());
    },
  };
}

export type SyncScheduler = ReturnType<typeof createSyncScheduler>;

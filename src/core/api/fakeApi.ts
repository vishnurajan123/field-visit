import type { Visit } from '../../features/visits/types';

export interface VisitApi {
  /** Resolves when the server has stored the visit. Rejects on any failure. */
  postVisit(visit: Visit): Promise<void>;
}

export interface FakeApiOptions {
  latencyMs?: number;
  /** 0..1 chance that a request fails. */
  failureRate?: number;
  random?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

/**
 * Stand-in for a real server. It:
 * - waits a bit, like a network call
 * - fails when "offline" or at random (failureRate)
 * - stores visits by id, so sending the same visit twice never makes a duplicate
 *   (a real server would honour the id as an idempotency key the same way)
 */
export function createFakeApi(opts: FakeApiOptions = {}) {
  const received = new Map<string, Visit>();
  const requests = new Map<string, number>();
  const random = opts.random ?? Math.random;
  const sleep = opts.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));

  const settings = {
    offline: false,
    failureRate: opts.failureRate ?? 0,
    latencyMs: opts.latencyMs ?? 600,
  };

  const api: VisitApi & {
    settings: typeof settings;
    /** Unique visits the server holds. */
    receivedCount(): number;
    /** Requests that reached the server for this visit (retries included). */
    requestsFor(id: string): number;
  } = {
    settings,
    receivedCount: () => received.size,
    requestsFor: (id) => requests.get(id) ?? 0,
    async postVisit(visit) {
      if (settings.offline) throw new Error('No signal');
      await sleep(settings.latencyMs);
      if (random() < settings.failureRate) throw new Error('Server did not respond');
      requests.set(visit.id, (requests.get(visit.id) ?? 0) + 1);
      received.set(visit.id, { ...visit }); // same id twice = overwrite, never a duplicate
    },
  };
  return api;
}

export type FakeApi = ReturnType<typeof createFakeApi>;

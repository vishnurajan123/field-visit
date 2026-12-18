export type Outcome = 'order' | 'no_order' | 'closed' | 'follow_up';

/**
 * pending  - saved on the phone, not yet accepted by the server
 * syncing  - a request is in flight right now
 * synced   - the server has confirmed it
 */
export type SyncStatus = 'pending' | 'syncing' | 'synced';

export interface Visit {
  /** Made on the phone. Doubles as the idempotency key for the server. */
  id: string;
  shopName: string;
  outcome: Outcome;
  note: string;
  /** Local file path inside the app's document folder, if a photo was taken. */
  photoUri: string | null;
  /** Epoch ms. */
  createdAt: number;
  syncStatus: SyncStatus;
  /** Failed sync attempts so far. */
  attempts: number;
  /** Epoch ms. The engine will not try this visit again before this time. */
  nextAttemptAt: number;
  lastError: string | null;
}

export type NewVisit = Pick<Visit, 'shopName' | 'outcome' | 'note' | 'photoUri'>;

export const OUTCOME_LABELS: Record<Outcome, string> = {
  order: 'Order placed',
  no_order: 'No order',
  closed: 'Shop closed',
  follow_up: 'Follow up',
};

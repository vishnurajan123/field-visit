import * as Crypto from 'expo-crypto';
import { useState } from 'react';
import { persistPhoto } from '../../../core/files';
import { changes, scheduler, store } from '../../../core/services';
import type { NewVisit, Outcome, Visit } from '../types';

export interface VisitDraft {
  shopName: string;
  outcome: Outcome | null;
  note: string;
  photoUri: string | null;
}

export type DraftErrors = Partial<Record<'shopName' | 'outcome', string>>;

export function validateDraft(d: VisitDraft): DraftErrors {
  const errors: DraftErrors = {};
  if (!d.shopName.trim()) errors.shopName = 'Enter the shop name.';
  if (!d.outcome) errors.outcome = 'Pick how the visit went.';
  return errors;
}

/**
 * Saves to the phone first, then asks for a sync. Never waits on the network,
 * so saving works the same with or without signal.
 */
export function useSaveVisit() {
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  async function save(input: NewVisit): Promise<boolean> {
    setSaving(true);
    setSaveError(null);
    try {
      const id = Crypto.randomUUID();
      let photoUri = input.photoUri;
      if (photoUri) {
        // If the copy fails, keep the picked file rather than lose the visit over a photo.
        photoUri = await persistPhoto(photoUri, id).catch(() => photoUri);
      }
      const now = Date.now();
      const visit: Visit = {
        id,
        shopName: input.shopName.trim(),
        outcome: input.outcome,
        note: input.note.trim(),
        photoUri,
        createdAt: now,
        syncStatus: 'pending',
        attempts: 0,
        nextAttemptAt: now,
        lastError: null,
      };
      await store.insert(visit);
      changes.emit();
      void scheduler.requestSync();
      return true;
    } catch (e) {
      setSaveError(`Couldn't save on this phone: ${e instanceof Error ? e.message : String(e)}`);
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { save, saving, saveError };
}

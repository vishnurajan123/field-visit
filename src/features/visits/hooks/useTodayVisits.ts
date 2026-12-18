import { useCallback, useEffect, useState } from 'react';
import { changes, store } from '../../../core/services';
import type { Visit } from '../types';

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Today's visits (phone's local day), newest first. Re-reads whenever a visit changes. */
export function useTodayVisits() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setVisits(await store.listSince(startOfToday()));
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    return changes.subscribe(() => void load());
  }, [load]);

  return { visits, loading };
}

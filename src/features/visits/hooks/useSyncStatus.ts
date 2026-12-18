import NetInfo from '@react-native-community/netinfo';
import { useCallback, useEffect, useState } from 'react';
import { api, changes, engine, scheduler, store } from '../../../core/services';

/** What the banner needs: how many visits are only on the phone, and can we send them now. */
export function useSyncStatus() {
  const [unsynced, setUnsynced] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [connected, setConnected] = useState(true);
  const [simulatedOffline, setSimulatedOffline] = useState(api.settings.offline);

  useEffect(() => {
    const refresh = async () => {
      setUnsynced(await store.countUnsynced());
      setSyncing(engine.isRunning());
      setSimulatedOffline(api.settings.offline);
    };
    void refresh();
    const offChanges = changes.subscribe(() => void refresh());
    const offNet = NetInfo.addEventListener((s) => setConnected(s.isConnected !== false));
    return () => {
      offChanges();
      offNet();
    };
  }, []);

  const sendNow = useCallback(() => scheduler.requestSync(true), []);

  return { unsynced, syncing, online: connected && !simulatedOffline, sendNow };
}

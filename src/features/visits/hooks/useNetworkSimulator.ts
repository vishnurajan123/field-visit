import { useState } from 'react';
import { api, changes, scheduler } from '../../../core/services';

/** Drives the "Test without signal" panel by changing the fake server's behaviour. */
export function useNetworkSimulator() {
  const [offline, setOffline] = useState(api.settings.offline);
  const [failureRate, setFailureRate] = useState(api.settings.failureRate);

  return {
    offline,
    failureRate,
    setOffline(v: boolean) {
      api.settings.offline = v;
      setOffline(v);
      changes.emit();
      // Like real signal returning: send everything waiting, ignoring backoff.
      if (!v) void scheduler.requestSync(true);
    },
    setFailureRate(v: number) {
      api.settings.failureRate = v;
      setFailureRate(v);
    },
  };
}

export const BASE_DELAY_MS = 2_000;
export const MAX_DELAY_MS = 60_000;

/**
 * Wait before the next try after `attempts` failures:
 * 2s, 4s, 8s, 16s, 32s, then 60s forever, plus up to 20% jitter
 * so many phones coming back online don't all retry at the same instant.
 */
export function backoffDelay(attempts: number, random: () => number = Math.random): number {
  const exp = BASE_DELAY_MS * 2 ** Math.max(0, attempts - 1);
  const capped = Math.min(exp, MAX_DELAY_MS);
  return Math.round(capped * (1 + 0.2 * random()));
}

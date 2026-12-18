import { backoffDelay, MAX_DELAY_MS } from '../src/core/sync/backoff';

describe('backoffDelay', () => {
  const noJitter = () => 0;

  test('doubles after each failure', () => {
    expect([1, 2, 3, 4, 5].map((n) => backoffDelay(n, noJitter))).toEqual([2_000, 4_000, 8_000, 16_000, 32_000]);
  });

  test('caps at one minute, even after many failures', () => {
    expect(backoffDelay(6, noJitter)).toBe(MAX_DELAY_MS);
    expect(backoffDelay(500, noJitter)).toBe(MAX_DELAY_MS);
  });

  test('adds at most 20% jitter', () => {
    expect(backoffDelay(1, () => 0.999)).toBeLessThanOrEqual(2_400);
    expect(backoffDelay(1, () => 0.999)).toBeGreaterThan(2_000);
  });
});

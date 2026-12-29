import { describe, expect, it } from 'vitest';
import { DAY_MS, toEpoch, toUtcString } from '@/lib/epoch';

describe('epoch conversion', () => {
  it('formats millisecond timestamps in UTC', () => {
    expect(toUtcString(0)).toBe('1970-01-01 00:00:00 UTC');
    expect(toUtcString(1_719_705_600_000)).toBe('2024-06-30 00:00:00 UTC');
  });

  it('rejects invalid timestamps', () => {
    expect(toUtcString(Number.NaN)).toBeNull();
    expect(toUtcString(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('parses datetime-local values in local time', () => {
    const expected = new Date(2024, 5, 30, 12, 30).getTime();
    expect(toEpoch('2024-06-30T12:30')).toBe(expected);
  });

  it('rejects invalid datetime-local values', () => {
    expect(toEpoch('')).toBeNull();
    expect(toEpoch('not-a-date')).toBeNull();
  });

  it('exposes one day in milliseconds for quick references', () => {
    expect(DAY_MS).toBe(86_400_000);
  });
});

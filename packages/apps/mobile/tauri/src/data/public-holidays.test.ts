import { describe, expect, it } from 'vitest';
import { publicHolidaysFor } from '@/data/public-holidays';

describe('regional public holidays', () => {
  it('returns fixed national holidays per region', () => {
    expect(publicHolidaysFor(new Date(2026, 3, 30), 'VN')).toContain(
      'Reunification Day'
    );
    expect(publicHolidaysFor(new Date(2026, 8, 2), 'VN')).toContain(
      'National Day'
    );
    expect(publicHolidaysFor(new Date(2026, 6, 4), 'US')).toContain(
      'Independence Day'
    );
    expect(publicHolidaysFor(new Date(2026, 6, 14), 'FR')).toContain(
      'Bastille Day'
    );
    expect(publicHolidaysFor(new Date(2026, 9, 3), 'DE')).toContain(
      'German Unity Day'
    );
  });

  it('computes Easter-based holidays', () => {
    // Easter 2026 is April 5 → Easter Monday April 6
    expect(publicHolidaysFor(new Date(2026, 3, 6), 'DE')).toContain(
      'Easter Monday'
    );
    expect(publicHolidaysFor(new Date(2026, 3, 3), 'DE')).toContain(
      'Good Friday'
    );
  });

  it('computes US floating holidays', () => {
    // Thanksgiving 2026: fourth Thursday of November = Nov 26
    expect(publicHolidaysFor(new Date(2026, 10, 26), 'US')).toContain(
      'Thanksgiving Day'
    );
    // Memorial Day 2026: last Monday of May = May 25
    expect(publicHolidaysFor(new Date(2026, 4, 25), 'US')).toContain(
      'Memorial Day'
    );
  });

  it('computes Japanese Happy Monday holidays', () => {
    // Coming of Age Day 2026: second Monday of January = Jan 12
    expect(publicHolidaysFor(new Date(2026, 0, 12), 'JP')).toContain(
      'Coming of Age Day'
    );
  });

  it('returns nothing for region none or non-holidays', () => {
    expect(publicHolidaysFor(new Date(2026, 3, 30), 'none')).toEqual([]);
    expect(publicHolidaysFor(new Date(2026, 3, 29), 'VN')).toEqual([]);
  });
});

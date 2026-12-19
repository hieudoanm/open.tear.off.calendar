import { describe, expect, it } from 'vitest';
import { annualEvents } from '@/data/events';
import { annualEventMeta, annualEventsForDate } from '@/lib/annual-events';

describe('annual events dataset', () => {
  it('migrates the complete Omni dataset', () => {
    expect(annualEvents).toHaveLength(707);
  });

  it('finds annual events by month and day regardless of year', () => {
    const titles = annualEventsForDate(new Date(2026, 0, 1)).map(
      (event) => event.title
    );

    expect(titles).toContain("New Year's Day");
    expect(titles).toContain('Eiichiro Oda');
    expect(titles).toContain('Nguyễn Chí Thanh');
  });

  it('uses valid Gregorian month and day values', () => {
    for (const event of annualEvents) {
      const date = new Date(2024, event.month - 1, event.date);
      expect(date.getMonth() + 1).toBe(event.month);
      expect(date.getDate()).toBe(event.date);
    }
  });

  it('formats useful metadata without empty segments', () => {
    const oda = annualEvents.find((event) => event.title === 'Eiichiro Oda');
    expect(oda).toBeDefined();
    expect(annualEventMeta(oda!)).toBe('birthday · 1975 · Mangaka · Japan');
  });
});

import { describe, expect, it } from 'vitest';
import { annualEvents } from '@/data/events';
import {
  annualEventAgeLabel,
  annualEventAnniversary,
  annualEventMeta,
  annualEventsForDate,
} from '@/lib/annual-events';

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

describe('age and anniversary calculations', () => {
  it('computes the age a birthday person turns in the viewed year', () => {
    const birthday = annualEvents.find(
      (event) => event.type === 'birthday' && event.year > 1900
    );
    expect(birthday).toBeDefined();
    const date = new Date(
      birthday!.year + 40,
      birthday!.month - 1,
      birthday!.date
    );
    expect(annualEventAgeLabel(birthday!, date)).toBe(40);
  });

  it('computes anniversaries for non-birthday events', () => {
    const founding = annualEvents.find(
      (event) => event.type === 'founded' && event.year > 1900
    );
    expect(founding).toBeDefined();
    const date = new Date(
      founding!.year + 25,
      founding!.month - 1,
      founding!.date
    );
    expect(annualEventAnniversary(founding!, date)).toBe(25);
    expect(annualEventAgeLabel(founding!, date)).toBeNull();
  });
});

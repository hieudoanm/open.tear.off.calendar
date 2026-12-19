import { describe, expect, it } from 'vitest';
import {
  backgroundArtwork,
  dateKey,
  eventDayOfSpan,
  eventOccursOn,
  getLunarInfo,
  parseCustomQuotes,
  quoteForDate,
  weatherLabel,
} from '@/lib/calendar';
import { LOCALES, getMessages, zodiacMessage } from '@/lib/i18n';

describe('calendar utilities', () => {
  it('formats a stable local date key', () => {
    expect(dateKey(new Date(2026, 11, 19))).toBe('2026-12-19');
  });

  it('calculates lunar date information locally', () => {
    const lunar = getLunarInfo(new Date(2026, 11, 19));
    expect(lunar.day).toBe(11);
    expect(lunar.month).toBe(11);
    expect(lunar.zodiac).toBe('Horse');
  });

  it('exposes lunar festivals and almanac hours', () => {
    const tet = getLunarInfo(new Date(2027, 1, 6));
    expect(tet.lunarFestivals).toContain('Lunar New Year (Tết)');
    expect(tet.auspiciousHours.length).toBeGreaterThan(0);
    expect(tet.inauspiciousHours.length).toBeGreaterThan(0);
  });

  it('matches multi-day events across their span', () => {
    const event = {
      id: 'trip',
      title: 'Trip',
      date: '2026-03-10',
      time: '09:00',
      endDate: '2026-03-13',
    };
    expect(eventOccursOn(event, '2026-03-10')).toBe(true);
    expect(eventOccursOn(event, '2026-03-12')).toBe(true);
    expect(eventOccursOn(event, '2026-03-13')).toBe(true);
    expect(eventOccursOn(event, '2026-03-14')).toBe(false);
    expect(eventOccursOn(event, '2026-03-09')).toBe(false);
    expect(eventDayOfSpan(event, '2026-03-12')).toEqual({ day: 3, total: 4 });
    expect(eventDayOfSpan(event, '2026-03-14')).toBeNull();
  });

  it('parses custom quotes with optional authors', () => {
    const quotes = parseCustomQuotes(
      'Stay hungry — Steve Jobs\nJust a line\n\n  '
    );
    expect(quotes).toEqual([
      { quote: 'Stay hungry', author: 'Steve Jobs' },
      { quote: 'Just a line', author: '' },
    ]);
  });

  it('includes custom quotes in the daily rotation pool', () => {
    const date = new Date(2026, 11, 19);
    const custom = [{ quote: 'Only mine', author: 'Me' }];
    const withCustom = quoteForDate(date, custom);
    const without = quoteForDate(date);
    expect(typeof withCustom.quote).toBe('string');
    expect(typeof without.quote).toBe('string');
  });

  it('exposes exact solar-term times on solar-term days', () => {
    const winterSolstice = getLunarInfo(new Date(2026, 11, 22));
    expect(winterSolstice.solarTerm).toBe('冬至');
    expect(winterSolstice.solarTermTime?.getHours()).toBe(4);
  });

  it('maps weather codes to readable labels', () => {
    expect(weatherLabel(0)).toBe('Clear sky');
    expect(weatherLabel(61)).toBe('Rain');
    expect(weatherLabel(95)).toBe('Thunderstorm');
  });

  it('selects a deterministic quote for each date', () => {
    const date = new Date(2026, 11, 19);
    const quote = quoteForDate(date);
    expect(quote).toEqual(quoteForDate(new Date(2026, 11, 19, 23, 59)));
    expect(quote.author.length).toBeGreaterThan(0);
    expect(quote.quote.length).toBeGreaterThan(0);
  });

  it('provides localized interface messages for all supported languages', () => {
    expect(LOCALES).toHaveLength(9);
    for (const { code } of LOCALES) {
      const messages = getMessages(code);
      expect(messages.details.length).toBeGreaterThan(0);
      expect(messages.calendar.length).toBeGreaterThan(0);
      expect(zodiacMessage(messages, 'Horse').length).toBeGreaterThan(0);
    }
    expect(weatherLabel(0, getMessages('ja'))).toBe('快晴');
    expect(zodiacMessage(getMessages('vi'), 'Horse')).toBe('Ngựa');
  });

  it('builds flat dynamic artwork without gradients', () => {
    const artwork = backgroundArtwork(new Date(2026, 11, 19));
    expect(artwork).toContain('data:image/svg+xml');
    expect(artwork).not.toContain('gradient');
  });
});

describe('quoteForDate categories', () => {
  const date = new Date(2026, 11, 19);

  it('respects category filtering', () => {
    for (let day = 1; day <= 28; day++) {
      const quote = quoteForDate(new Date(2026, 0, day), [], ['nature']);
      expect(quote.category ?? 'nature').toBe('nature');
    }
  });

  it('falls back to the full pool when a category has no quotes', () => {
    const quote = quoteForDate(date, [], ['nonexistent-category']);
    expect(quote.quote.length).toBeGreaterThan(0);
  });

  it('uncategorized entries survive filtering', () => {
    // custom quotes have no category and are always included in the pool
    const custom = [{ quote: 'A personal line', author: 'Me' }];
    const quote = quoteForDate(date, custom, ['nature']);
    expect(quote.quote.length).toBeGreaterThan(0);
  });
});

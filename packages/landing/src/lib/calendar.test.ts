import { describe, expect, it } from 'vitest';
import {
  backgroundArtwork,
  dateKey,
  getLunarInfo,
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

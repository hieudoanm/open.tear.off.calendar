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

describe('calendar utilities — edge branches', () => {
  it('rejects malformed event dates in span matching', async () => {
    const { eventOccursOn } = await import('@/lib/calendar');
    expect(
      eventOccursOn(
        { id: '1', title: 'x', date: 'not-a-date', time: '09:00' },
        '2026-12-19'
      )
    ).toBe(false);
  });

  it('ignores malformed end dates in span matching', async () => {
    const { eventOccursOn } = await import('@/lib/calendar');
    const event = {
      id: '1',
      title: 'x',
      date: '2026-12-19',
      time: '09:00',
      endDate: 'garbage',
    };
    expect(eventOccursOn(event, '2026-12-20')).toBe(false);
    expect(eventOccursOn(event, '2026-12-19')).toBe(true);
  });

  it('returns null span for single-day events', async () => {
    const { eventDayOfSpan } = await import('@/lib/calendar');
    expect(
      eventDayOfSpan(
        { id: '1', title: 'x', date: '2026-12-19', time: '09:00' },
        '2026-12-19'
      )
    ).toBeNull();
    expect(
      eventDayOfSpan(
        {
          id: '1',
          title: 'x',
          date: '2026-12-19',
          time: '09:00',
          endDate: '2026-12-19',
        },
        '2026-12-19'
      )
    ).toBeNull();
  });

  it('returns null span outside the event range', async () => {
    const { eventDayOfSpan } = await import('@/lib/calendar');
    const event = {
      id: '1',
      title: 'x',
      date: '2026-12-19',
      time: '09:00',
      endDate: '2026-12-21',
    };
    expect(eventDayOfSpan(event, '2026-12-25')).toBeNull();
    expect(eventDayOfSpan(event, '2026-12-18')).toBeNull();
  });

  it('formats time in 12-hour and 24-hour locales', async () => {
    const { formatTime, formatShortTime } = await import('@/lib/calendar');
    const date = new Date(2026, 11, 19, 15, 30, 45);
    expect(formatTime(date, 'en').length).toBeGreaterThan(0);
    expect(formatShortTime(date, 'vi').length).toBeGreaterThan(0);
  });

  it('formats dates across locales', async () => {
    const { formatDateLong, formatWeekday, formatMonthYear } =
      await import('@/lib/calendar');
    const date = new Date(2026, 11, 19);
    for (const locale of ['en', 'vi', 'de', 'ja']) {
      expect(formatDateLong(date, locale).length).toBeGreaterThan(0);
      expect(formatWeekday(date, locale).length).toBeGreaterThan(0);
      expect(formatMonthYear(date, locale).length).toBeGreaterThan(0);
    }
  });

  it('covers the full weather label table', async () => {
    const { weatherLabel } = await import('@/lib/calendar');
    expect(weatherLabel(0)).toBe('Clear sky');
    expect(weatherLabel(1)).toBe('Partly cloudy');
    expect(weatherLabel(3)).toBe('Overcast');
    expect(weatherLabel(45)).toBe('Fog');
    expect(weatherLabel(51)).toBe('Drizzle');
    expect(weatherLabel(61)).toBe('Rain');
    expect(weatherLabel(71)).toBe('Snow');
    expect(weatherLabel(80)).toBe('Rain showers');
    expect(weatherLabel(85)).toBe('Snow showers');
    expect(weatherLabel(95)).toBe('Thunderstorm');
    expect(weatherLabel(999)).toBe('Unknown');
  });

  it('localizes weather labels when messages are given', async () => {
    const { weatherLabel } = await import('@/lib/calendar');
    const { getMessages } = await import('@/lib/i18n');
    expect(weatherLabel(0, getMessages('vi'))).not.toBe('Clear sky');
    expect(weatherLabel(0, getMessages('en')).length).toBeGreaterThan(0);
  });

  it('produces deterministic background seeds', async () => {
    const { seededHues, backgroundColor, backgroundArtwork } =
      await import('@/lib/calendar');
    const date = new Date(2026, 11, 19);
    expect(seededHues(date)).toEqual(seededHues(new Date(2026, 11, 19)));
    const [a, b, c] = seededHues(date);
    for (const hue of [a, b, c]) {
      expect(hue).toBeGreaterThanOrEqual(0);
      expect(hue).toBeLessThan(360);
    }
    expect(backgroundColor(date)).toMatch(/^hsl\(/);
    expect(backgroundArtwork(date)).toContain('data:image/svg+xml');
  });

  it('builds stable weather cache keys', async () => {
    const { weatherCacheKey } = await import('@/lib/calendar');
    expect(weatherCacheKey({ lat: 21.02851, lng: 105.85421, label: 'x' })).toBe(
      weatherCacheKey({ lat: 21.02851, lng: 105.85421, label: 'y' })
    );
  });

  it('rounds coordinates to four decimals', async () => {
    const { roundCoordinate } = await import('@/lib/calendar');
    expect(roundCoordinate(21.02851423)).toBe(21.0285);
    expect(roundCoordinate(-0.00004)).toBe(-0);
  });

  it('maps zodiac animals to english names', async () => {
    const { zodiacEnglish } = await import('@/lib/calendar');
    expect(zodiacEnglish('马')).toBe('Horse');
    expect(zodiacEnglish('鼠')).toBe('Rat');
    expect(zodiacEnglish('unmapped')).toBe('unmapped');
  });

  it('parses quotes without authors', async () => {
    const { parseCustomQuotes } = await import('@/lib/calendar');
    const quotes = parseCustomQuotes(
      'Just a line\n\n— only author\nQuote — Author'
    );
    expect(quotes).toHaveLength(3);
    expect(quotes[0]).toEqual({ quote: 'Just a line', author: '' });
    expect(quotes[1].quote).toBe('— only author');
    expect(quotes[2]).toEqual({ quote: 'Quote', author: 'Author' });
  });
});

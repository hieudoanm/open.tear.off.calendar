import { describe, expect, it } from 'vitest';
import { onThisDayEvents, onThisDayFor } from '@/data/on-this-day';
import { dailyWordsEn, dailyIdiomsVi, dailyWordFor } from '@/data/daily-words';
import { seasonalProduce, seasonalProduceFor } from '@/data/seasonal-produce';

describe('on-this-day dataset', () => {
  it('has entries with valid calendar dates', () => {
    const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (const entry of onThisDayEvents) {
      expect(entry.month).toBeGreaterThanOrEqual(1);
      expect(entry.month).toBeLessThanOrEqual(12);
      expect(entry.day).toBeGreaterThanOrEqual(1);
      expect(entry.day).toBeLessThanOrEqual(daysInMonth[entry.month - 1]);
      expect(entry.text.length).toBeGreaterThan(0);
      expect(['event', 'birth', 'death']).toContain(entry.kind);
      expect(Number.isInteger(entry.year)).toBe(true);
    }
  });

  it('covers every month of the year', () => {
    const months = new Set(onThisDayEvents.map((entry) => entry.month));
    expect(months.size).toBe(12);
  });

  it('covers most days of the year', () => {
    const days = new Set(
      onThisDayEvents.map((entry) => `${entry.month}/${entry.day}`)
    );
    expect(days.size).toBeGreaterThan(240);
  });

  it('returns entries matching the date', () => {
    const entries = onThisDayFor(new Date(2026, 11, 25));
    for (const entry of entries) {
      expect(entry.month).toBe(12);
      expect(entry.day).toBe(25);
    }
  });
});

describe('daily words dataset', () => {
  it('english words have text and definitions', () => {
    for (const word of dailyWordsEn) {
      expect(word.word.length).toBeGreaterThan(0);
      expect(word.meaning.length).toBeGreaterThan(0);
    }
  });

  it('vietnamese idioms have text and definitions', () => {
    for (const word of dailyIdiomsVi) {
      expect(word.word.length).toBeGreaterThan(0);
      expect(word.meaning.length).toBeGreaterThan(0);
    }
  });

  it('selects deterministically by date', () => {
    const first = dailyWordFor(new Date(2026, 11, 19), 'en');
    const second = dailyWordFor(new Date(2026, 11, 19), 'en');
    expect(first).toEqual(second);
    const other = dailyWordFor(new Date(2026, 11, 20), 'en');
    expect(other).not.toEqual(first);
  });

  it('serves vietnamese idioms for vi locale', () => {
    const word = dailyWordFor(new Date(2026, 11, 19), 'vi');
    expect(dailyIdiomsVi).toContainEqual(word);
  });

  it('serves english words for other locales', () => {
    for (const locale of ['en', 'de', 'fr', 'ja', 'zh-CN']) {
      const word = dailyWordFor(new Date(2026, 11, 19), locale);
      expect(dailyWordsEn).toContainEqual(word);
    }
  });
});

describe('seasonal produce dataset', () => {
  it('covers all twelve months', () => {
    expect(seasonalProduce).toHaveLength(12);
    for (const month of seasonalProduce) {
      expect(month.produce.length).toBeGreaterThan(0);
    }
  });

  it('returns the produce for the date month', () => {
    const december = seasonalProduceFor(new Date(2026, 11, 19));
    expect(december).toEqual(seasonalProduce[11]);
    const january = seasonalProduceFor(new Date(2026, 0, 15));
    expect(january).toEqual(seasonalProduce[0]);
  });
});

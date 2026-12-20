import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  burnInOffset,
  isNightDimmingActive,
} from '@/lib/preferences';

describe('device preferences', () => {
  it('handles overnight dimming ranges', () => {
    const preferences = {
      ...DEFAULT_PREFERENCES,
      nightDimmingEnabled: true,
      nightDimmingStart: '22:00',
      nightDimmingEnd: '06:00',
    };
    expect(
      isNightDimmingActive(new Date(2026, 11, 19, 23, 0), preferences)
    ).toBe(true);
    expect(
      isNightDimmingActive(new Date(2026, 11, 19, 12, 0), preferences)
    ).toBe(false);
    expect(
      isNightDimmingActive(new Date(2026, 11, 19, 5, 59), preferences)
    ).toBe(true);
  });

  it('keeps burn-in offsets within one pixel in each direction', () => {
    const offset = burnInOffset(new Date(2026, 11, 19, 12, 0), true);
    expect(Math.abs(offset.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(offset.y)).toBeLessThanOrEqual(1);
    expect(burnInOffset(new Date(2026, 11, 19, 12, 0), false)).toEqual({
      x: 0,
      y: 0,
    });
  });
});

describe('readPreferences', () => {
  it('returns defaults when storage is empty', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => undefined,
    });
    const { readPreferences, DEFAULT_PREFERENCES: defaults } =
      await import('@/lib/preferences');
    expect(readPreferences()).toEqual(defaults);
    vi.unstubAllGlobals();
  });

  it('merges stored partial preferences over defaults', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', {
      getItem: () =>
        JSON.stringify({ tearSound: true, region: 'VN', textScale: 'large' }),
      setItem: () => undefined,
    });
    const { readPreferences } = await import('@/lib/preferences');
    const preferences = readPreferences();
    expect(preferences.tearSound).toBe(true);
    expect(preferences.region).toBe('VN');
    expect(preferences.textScale).toBe('large');
    expect(preferences.hourlyChime).toBe(false);
    vi.unstubAllGlobals();
  });

  it('repairs malformed array fields', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', {
      getItem: () =>
        JSON.stringify({ pinnedCountdowns: 'broken', quoteCategories: 42 }),
      setItem: () => undefined,
    });
    const { readPreferences } = await import('@/lib/preferences');
    expect(readPreferences().pinnedCountdowns).toEqual([]);
    expect(readPreferences().quoteCategories).toEqual([]);
    vi.unstubAllGlobals();
  });

  it('returns defaults on corrupt JSON', async () => {
    vi.resetModules();
    vi.stubGlobal('localStorage', {
      getItem: () => '{not json',
      setItem: () => undefined,
    });
    const { readPreferences, DEFAULT_PREFERENCES: defaults } =
      await import('@/lib/preferences');
    expect(readPreferences()).toEqual(defaults);
    vi.unstubAllGlobals();
  });
});

describe('isSunDimmingActive', () => {
  const sunrise = new Date(2026, 11, 19, 6, 30);
  const sunset = new Date(2026, 11, 19, 17, 30);

  it('is inactive during daylight', async () => {
    const { isSunDimmingActive } = await import('@/lib/preferences');
    expect(
      isSunDimmingActive(new Date(2026, 11, 19, 12, 0), sunrise, sunset)
    ).toBe(false);
  });

  it('is active before sunrise and after sunset', async () => {
    const { isSunDimmingActive } = await import('@/lib/preferences');
    expect(
      isSunDimmingActive(new Date(2026, 11, 19, 5, 0), sunrise, sunset)
    ).toBe(true);
    expect(
      isSunDimmingActive(new Date(2026, 11, 19, 20, 0), sunrise, sunset)
    ).toBe(true);
  });

  it('is inactive when sun times are unavailable', async () => {
    const { isSunDimmingActive } = await import('@/lib/preferences');
    expect(
      isSunDimmingActive(new Date(2026, 11, 19, 20, 0), null, sunset)
    ).toBe(false);
    expect(
      isSunDimmingActive(new Date(2026, 11, 19, 20, 0), sunrise, null)
    ).toBe(false);
    expect(isSunDimmingActive(new Date(2026, 11, 19, 20, 0), null, null)).toBe(
      false
    );
  });
});

describe('additional dimming and burn-in branches', () => {
  it('handles same-day dimming ranges', () => {
    const preferences = {
      ...DEFAULT_PREFERENCES,
      nightDimmingEnabled: true,
      nightDimmingStart: '12:00',
      nightDimmingEnd: '14:00',
    };
    expect(
      isNightDimmingActive(new Date(2026, 11, 19, 13, 0), preferences)
    ).toBe(true);
    expect(
      isNightDimmingActive(new Date(2026, 11, 19, 15, 0), preferences)
    ).toBe(false);
  });

  it('is inactive when dimming is disabled', () => {
    const preferences = {
      ...DEFAULT_PREFERENCES,
      nightDimmingEnabled: false,
    };
    expect(
      isNightDimmingActive(new Date(2026, 11, 19, 23, 0), preferences)
    ).toBe(false);
  });

  it('handles malformed time strings', () => {
    const preferences = {
      ...DEFAULT_PREFERENCES,
      nightDimmingEnabled: true,
      nightDimmingStart: 'invalid',
      nightDimmingEnd: 'also-invalid',
    };
    expect(
      isNightDimmingActive(new Date(2026, 11, 19, 12, 0), preferences)
    ).toBe(false);
  });

  it('returns zero burn-in offsets when disabled', () => {
    expect(burnInOffset(new Date(), false)).toEqual({ x: 0, y: 0 });
  });

  it('varies burn-in offsets across ten-minute slots', () => {
    const offsets = new Set<string>();
    for (let slot = 0; slot < 9; slot += 1) {
      const date = new Date(2026, 11, 19, 12, slot * 10);
      const offset = burnInOffset(date, true);
      offsets.add(`${offset.x},${offset.y}`);
    }
    expect(offsets.size).toBe(9);
  });
});

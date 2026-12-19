import { describe, expect, it } from 'vitest';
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

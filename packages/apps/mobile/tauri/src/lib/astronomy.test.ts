import { describe, expect, it } from 'vitest';
import {
  azimuthDegrees,
  moonPhaseForDate,
  sunPositionNow,
  sunTimesForDate,
  utcOffsetMinutes,
} from '@/lib/astronomy';
import type { LocationSetting } from '@open-tear-off-calendar/calendar';

const HANOI: LocationSetting = { lat: 21.0285, lng: 105.8542, label: 'Hanoi' };
const LONDON: LocationSetting = { lat: 51.5074, lng: -0.1278, label: 'London' };

describe('utcOffsetMinutes', () => {
  it('computes positive offsets east of UTC', () => {
    expect(utcOffsetMinutes('Asia/Ho_Chi_Minh', new Date(2026, 11, 19))).toBe(
      420
    );
  });

  it('computes negative offsets west of UTC', () => {
    const offset = utcOffsetMinutes('America/New_York', new Date(2026, 11, 19));
    expect(offset).toBe(-300);
  });

  it('respects daylight saving time', () => {
    const winter = utcOffsetMinutes('Europe/London', new Date(2026, 0, 15));
    const summer = utcOffsetMinutes('Europe/London', new Date(2026, 6, 15));
    expect(winter).toBe(0);
    expect(summer).toBe(60);
  });

  it('returns zero for invalid timezones', () => {
    expect(utcOffsetMinutes('Not/AZone', new Date())).toBe(0);
  });
});

describe('sunTimesForDate', () => {
  it('returns sunrise before sunset for ordinary locations', () => {
    const times = sunTimesForDate(new Date(2026, 11, 19), HANOI);
    expect(times.sunrise).toBeInstanceOf(Date);
    expect(times.sunset).toBeInstanceOf(Date);
    expect(times.sunset!.getTime()).toBeGreaterThan(times.sunrise!.getTime());
  });

  it('places sunrise and sunset on the local civil day', () => {
    const times = sunTimesForDate(new Date(2026, 11, 19), HANOI);
    // Hanoi december sunrise ~06:2x local = ~23:2x UTC previous day
    const sunriseHourUtc = times.sunrise!.getUTCHours();
    expect(sunriseHourUtc).toBeGreaterThanOrEqual(22);
    const sunsetHourUtc = times.sunset!.getUTCHours();
    expect(sunsetHourUtc).toBeGreaterThanOrEqual(9);
    expect(sunsetHourUtc).toBeLessThanOrEqual(12);
  });

  it('computes positive daylight duration', () => {
    const times = sunTimesForDate(new Date(2026, 11, 19), HANOI);
    expect(times.daylightMinutes).toBeGreaterThan(600);
    expect(times.daylightMinutes).toBeLessThan(780);
  });

  it('includes solar noon and golden hour boundaries', () => {
    const times = sunTimesForDate(new Date(2026, 5, 21), LONDON);
    expect(times.solarNoon).toBeInstanceOf(Date);
    expect(times.goldenHourEnd).toBeInstanceOf(Date);
    expect(times.goldenHour).toBeInstanceOf(Date);
  });

  it('reports a valid timezone name for the location', () => {
    const timeZone = sunTimesForDate(new Date(2026, 11, 19), HANOI).timeZone;
    expect(timeZone).toMatch(/^Asia\//);
    expect(() => Intl.DateTimeFormat(undefined, { timeZone })).not.toThrow();
  });
});

describe('moonPhaseForDate', () => {
  it('returns illumination fraction within bounds', () => {
    const phase = moonPhaseForDate(new Date(2026, 11, 19), HANOI);
    expect(phase.illumination).toBeGreaterThanOrEqual(0);
    expect(phase.illumination).toBeLessThanOrEqual(1);
    expect(phase.phase).toBeGreaterThanOrEqual(0);
    expect(phase.phase).toBeLessThan(1);
  });

  it('classifies phase keys across the cycle', () => {
    const keys = new Set<string>();
    for (let day = 0; day < 30; day += 1) {
      keys.add(moonPhaseForDate(new Date(2026, 0, 1 + day)).key);
    }
    expect(keys.size).toBeGreaterThan(3);
  });

  it('provides moonrise or moonset when a location is given', () => {
    const phase = moonPhaseForDate(new Date(2026, 11, 19), HANOI);
    expect(
      phase.moonrise instanceof Date || phase.moonset instanceof Date
    ).toBe(true);
  });

  it('omits moon times without a location', () => {
    const phase = moonPhaseForDate(new Date(2026, 11, 19));
    expect(phase.moonrise).toBeNull();
    expect(phase.moonset).toBeNull();
  });
});

describe('sunPositionNow', () => {
  it('returns degree-based azimuth and altitude', () => {
    const solarNoonUtc = new Date('2026-12-19T04:52:00Z');
    const position = sunPositionNow(solarNoonUtc, HANOI);
    expect(position.altitude).toBeGreaterThan(0);
    expect(position.aboveHorizon).toBe(true);
    expect(position.azimuth).toBeGreaterThan(150);
    expect(position.azimuth).toBeLessThan(210);
  });

  it('reports below-horizon positions at night', () => {
    const midnightUtc = new Date('2026-12-19T17:00:00Z');
    const position = sunPositionNow(midnightUtc, HANOI);
    expect(position.aboveHorizon).toBe(false);
  });
});

describe('azimuthDegrees', () => {
  it('normalizes into 0-360', () => {
    expect(azimuthDegrees(180)).toBe(180);
    expect(azimuthDegrees(360)).toBe(0);
    expect(azimuthDegrees(-90)).toBe(270);
    expect(azimuthDegrees(725)).toBe(5);
  });
});

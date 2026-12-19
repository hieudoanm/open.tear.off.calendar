import {
  getMoonIllumination,
  getMoonTimes,
  getPosition,
  getTimes,
} from 'suncalc';
import tzLookup from 'tz-lookup';
import type { LocationSetting } from '@/lib/calendar';

export type SunTimes = {
  sunrise: Date | null;
  sunset: Date | null;
  solarNoon: Date | null;
  goldenHour: Date | null;
  goldenHourEnd: Date | null;
  daylightMinutes: number | null;
  timeZone: string;
};

export type MoonPhaseKey =
  | 'new'
  | 'waxingCrescent'
  | 'firstQuarter'
  | 'waxingGibbous'
  | 'full'
  | 'waningGibbous'
  | 'lastQuarter'
  | 'waningCrescent';

export type MoonPhaseInfo = {
  key: MoonPhaseKey;
  phase: number;
  illumination: number;
  moonrise: Date | null;
  moonset: Date | null;
};

const validDate = (date: Date): boolean =>
  date instanceof Date && !Number.isNaN(date.getTime());

export const sunTimesForDate = (
  date: Date,
  location: LocationSetting
): SunTimes => {
  const localNoon = new Date(date);
  localNoon.setHours(12, 0, 0, 0);
  const times = getTimes(localNoon, location.lat, location.lng);
  const sunrise = validDate(times.sunrise) ? times.sunrise : null;
  const sunset = validDate(times.sunset) ? times.sunset : null;
  let timeZone = 'UTC';
  try {
    timeZone = tzLookup(location.lat, location.lng);
  } catch {}

  return {
    sunrise,
    sunset,
    solarNoon: validDate(times.solarNoon) ? times.solarNoon : null,
    goldenHour: validDate(times.goldenHour) ? times.goldenHour : null,
    goldenHourEnd: validDate(times.goldenHourEnd) ? times.goldenHourEnd : null,
    timeZone,
    daylightMinutes:
      sunrise && sunset
        ? Math.round((sunset.getTime() - sunrise.getTime()) / 60000)
        : null,
  };
};

const phaseKey = (phase: number): MoonPhaseKey => {
  if (phase < 0.033 || phase >= 0.967) return 'new';
  if (phase < 0.217) return 'waxingCrescent';
  if (phase < 0.283) return 'firstQuarter';
  if (phase < 0.467) return 'waxingGibbous';
  if (phase < 0.533) return 'full';
  if (phase < 0.717) return 'waningGibbous';
  if (phase < 0.783) return 'lastQuarter';
  return 'waningCrescent';
};

export const moonPhaseForDate = (
  date: Date,
  location?: LocationSetting
): MoonPhaseInfo => {
  const localNoon = new Date(date);
  localNoon.setHours(12, 0, 0, 0);
  const illumination = getMoonIllumination(localNoon);
  const times = location
    ? getMoonTimes(localNoon, location.lat, location.lng)
    : null;
  return {
    key: phaseKey(illumination.phase),
    phase: illumination.phase,
    illumination: illumination.fraction,
    moonrise: times && validDate(times.rise) ? times.rise : null,
    moonset: times && validDate(times.set) ? times.set : null,
  };
};

export type SunPosition = {
  azimuth: number;
  altitude: number;
  aboveHorizon: boolean;
};

export const sunPositionNow = (
  now: Date,
  location: LocationSetting
): SunPosition => {
  const position = getPosition(now, location.lat, location.lng);
  return {
    azimuth: position.azimuth,
    altitude: position.altitude,
    aboveHorizon: position.altitude > 0,
  };
};

export const azimuthDegrees = (azimuth: number): number =>
  ((azimuth * 180) / Math.PI + 180) % 360;

import { describe, expect, it } from 'vitest';
import type { AnnualEvent } from '@/data/events';
import { moonPhaseForDate, sunTimesForDate } from '@/lib/astronomy';
import { DEFAULT_LOCATION } from '@open-tear-off-calendar/calendar';
import {
  formatCountdown,
  annualEventCountdown,
  isoWeekInfo,
  lunarNewYearCountdown,
  personalEventCountdown,
  nextEventCountdown,
  yearProgress,
  nextSolarTermCountdown,
  nextZodiacYearCountdown,
} from '@/lib/date-metrics';
import { getMessages } from '@open-tear-off-calendar/calendar';
import {
  christianObservances,
  hebrewObservances,
  islamicObservances,
} from '@open-tear-off-calendar/calendar';

const annual = (month: number, date: number, title: string): AnnualEvent => ({
  year: 1,
  month,
  date,
  title,
  frequency: 'annual',
  type: 'holiday',
  country: 'International',
  field: 'calendar',
});

describe('date metrics', () => {
  it('calculates ISO week numbers across year boundaries', () => {
    expect(isoWeekInfo(new Date(2026, 11, 19))).toEqual({
      week: 51,
      year: 2026,
    });
    expect(isoWeekInfo(new Date(2021, 0, 1))).toEqual({
      week: 53,
      year: 2020,
    });
  });

  it('calculates day-of-year progress', () => {
    const progress = yearProgress(new Date(2026, 11, 19));
    expect(progress.dayOfYear).toBe(353);
    expect(progress.daysInYear).toBe(365);
    expect(progress.remainingDays).toBe(12);
  });

  it('selects the nearest personal or annual event', () => {
    const countdown = nextEventCountdown(
      new Date(2026, 11, 19),
      [
        {
          id: 'personal',
          title: 'Personal event',
          date: '2026-12-20',
          time: '09:00',
        },
      ],
      [annual(12, 25, 'Christmas Day')]
    );
    expect(countdown?.title).toBe('Personal event');
    expect(countdown?.days).toBe(1);
  });

  it('rolls annual events into the following year', () => {
    const countdown = nextEventCountdown(
      new Date(2026, 11, 26),
      [],
      [annual(12, 25, 'Christmas Day')]
    );
    expect(countdown?.date).toBe('2027-12-25');
    expect(countdown?.days).toBe(364);
  });

  it('builds countdowns for explicitly selected events', () => {
    expect(
      personalEventCountdown(new Date(2026, 11, 19), {
        id: 'exam',
        title: 'Exam',
        date: '2027-01-10',
        time: '09:00',
      })?.days
    ).toBe(22);
    expect(
      annualEventCountdown(
        new Date(2026, 11, 19),
        annual(12, 25, 'Christmas Day')
      )?.days
    ).toBe(6);
  });

  it('counts down to Lunar New Year dynamically', () => {
    const countdown = lunarNewYearCountdown(new Date(2026, 11, 19));
    expect(countdown?.date).toBe('2027-02-06');
    expect(countdown?.days).toBe(49);
  });

  it('formats localized countdown phrases', () => {
    const messages = getMessages('vi');
    expect(
      formatCountdown(messages, {
        title: 'Tết',
        date: '2027-02-06',
        days: 2,
        recurring: true,
      })
    ).toBe('còn 2 ngày');
  });
});

describe('astronomy', () => {
  it('calculates sunrise, sunset and daylight duration', () => {
    const times = sunTimesForDate(new Date(2026, 11, 19), DEFAULT_LOCATION);
    expect(times.timeZone).toBe('Asia/Ho_Chi_Minh');
    expect(times.sunrise).not.toBeNull();
    expect(times.sunset).not.toBeNull();
    expect(times.sunset!.getTime()).toBeGreaterThan(times.sunrise!.getTime());
    expect(times.daylightMinutes).toBeGreaterThan(650);
    expect(times.daylightMinutes).toBeLessThan(730);
    expect(times.solarNoon).not.toBeNull();
    expect(times.goldenHour).not.toBeNull();
    expect(times.goldenHourEnd).not.toBeNull();
  });

  it('calculates moon phase and illumination', () => {
    const moon = moonPhaseForDate(new Date(2026, 11, 19), DEFAULT_LOCATION);
    expect(moon.illumination).toBeGreaterThanOrEqual(0);
    expect(moon.illumination).toBeLessThanOrEqual(1);
    expect(moon.key.length).toBeGreaterThan(0);
    expect(moon.moonrise).not.toBeNull();
    expect(moon.moonset).not.toBeNull();
  });
});

describe('religious observances', () => {
  it('calculates Easter-dependent observances', () => {
    expect(christianObservances(new Date(2026, 3, 5))).toContain(
      'Easter Sunday'
    );
    expect(christianObservances(new Date(2026, 3, 3))).toContain('Good Friday');
  });

  it('calculates tabular Islamic observances', () => {
    expect(islamicObservances(new Date(2026, 1, 18))).toContain(
      'Ramadan begins (tabular)'
    );
    expect(islamicObservances(new Date(2026, 2, 20))).toContain(
      'Eid al-Fitr (tabular)'
    );
  });

  it('calculates Hebrew calendar observances', () => {
    expect(hebrewObservances(new Date(2026, 8, 12))).toContain('Rosh Hashanah');
    expect(hebrewObservances(new Date(2026, 8, 21))).toContain('Yom Kippur');
    expect(hebrewObservances(new Date(2026, 3, 2))).toContain(
      'Passover begins'
    );
  });
});

describe('solar term and zodiac countdowns', () => {
  it('finds the next solar term within days', () => {
    const countdown = nextSolarTermCountdown(new Date(2026, 11, 19));
    expect(countdown).not.toBeNull();
    expect(countdown!.name).toBe('冬至');
    expect(countdown!.date).toBe('2026-12-22');
    expect(countdown!.days).toBe(3);
  });

  it('counts down to the next zodiac year', () => {
    const countdown = nextZodiacYearCountdown(new Date(2026, 11, 19));
    expect(countdown).not.toBeNull();
    expect(countdown!.zodiac).toBe('Goat');
    expect(countdown!.date).toBe('2027-02-06');
    expect(countdown!.days).toBeGreaterThan(0);
  });
});

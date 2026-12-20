import { Solar } from 'lunar-typescript';
import type { AnnualEvent } from '@/data/events';
import type { CalendarEvent } from '@open-tear-off-calendar/calendar';
import { zodiacEnglish } from '@open-tear-off-calendar/calendar';
import type { Messages } from '@open-tear-off-calendar/calendar';

export type IsoWeekInfo = {
  week: number;
  year: number;
};

export type YearProgress = {
  dayOfYear: number;
  daysInYear: number;
  remainingDays: number;
  fraction: number;
};

export type EventCountdown = {
  title: string;
  date: string;
  days: number;
  recurring: boolean;
};

const utcDay = (year: number, monthIndex: number, day: number): number =>
  Date.UTC(year, monthIndex, day);

const utcDayForDate = (date: Date): number =>
  utcDay(date.getFullYear(), date.getMonth(), date.getDate());

const daysBetween = (targetUtc: number, baseUtc: number): number =>
  Math.round((targetUtc - baseUtc) / 86400000);

export const isoWeekInfo = (date: Date): IsoWeekInfo => {
  const target = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const day = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  return {
    year: target.getUTCFullYear(),
    week:
      Math.floor((target.getTime() - yearStart.getTime()) / 86400000 / 7) + 1,
  };
};

export const yearProgress = (date: Date): YearProgress => {
  const year = date.getFullYear();
  const start = utcDay(year, 0, 1);
  const end = utcDay(year + 1, 0, 1);
  const current = utcDayForDate(date);
  const daysInYear = Math.round((end - start) / 86400000);
  const dayOfYear = Math.round((current - start) / 86400000) + 1;
  return {
    dayOfYear,
    daysInYear,
    remainingDays: daysInYear - dayOfYear,
    fraction: dayOfYear / daysInYear,
  };
};

const parseEventDate = (value: string): number | null => {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  return utcDay(year, month - 1, day);
};

const annualOccurrence = (event: AnnualEvent, year: number): number | null => {
  const value = utcDay(year, event.month - 1, event.date);
  const check = new Date(value);
  return check.getUTCMonth() === event.month - 1 &&
    check.getUTCDate() === event.date
    ? value
    : null;
};

const pad2 = (value: number): string => String(value).padStart(2, '0');

const dateFromUtc = (value: number): string => {
  const date = new Date(value);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
};

export const personalEventCountdown = (
  date: Date,
  event: CalendarEvent
): EventCountdown | null => {
  const occurrence = parseEventDate(event.date);
  if (occurrence === null) return null;
  const days = daysBetween(occurrence, utcDayForDate(date));
  return days >= 0
    ? { title: event.title, date: event.date, days, recurring: false }
    : null;
};

export const annualEventCountdown = (
  date: Date,
  event: AnnualEvent
): EventCountdown | null => {
  const base = utcDayForDate(date);
  let occurrence = annualOccurrence(event, date.getFullYear());
  if (occurrence !== null && daysBetween(occurrence, base) < 0) {
    occurrence = annualOccurrence(event, date.getFullYear() + 1);
  }
  if (occurrence === null) return null;
  return {
    title: event.title,
    date: dateFromUtc(occurrence),
    days: daysBetween(occurrence, base),
    recurring: true,
  };
};

export const nextEventCountdown = (
  date: Date,
  personalEvents: CalendarEvent[],
  annualEvents: AnnualEvent[]
): EventCountdown | null => {
  const base = utcDayForDate(date);
  const candidates: EventCountdown[] = [];

  for (const event of personalEvents) {
    const occurrence = parseEventDate(event.date);
    if (occurrence === null) continue;
    const days = daysBetween(occurrence, base);
    if (days >= 0) {
      candidates.push({
        title: event.title,
        date: event.date,
        days,
        recurring: false,
      });
    }
  }

  const year = date.getFullYear();
  for (const event of annualEvents) {
    let occurrence = annualOccurrence(event, year);
    if (occurrence !== null && daysBetween(occurrence, base) < 0) {
      occurrence = annualOccurrence(event, year + 1);
    }
    if (occurrence === null) continue;
    candidates.push({
      title: event.title,
      date: dateFromUtc(occurrence),
      days: daysBetween(occurrence, base),
      recurring: true,
    });
  }

  return (
    candidates.sort(
      (a, b) =>
        a.days - b.days ||
        Number(a.recurring) - Number(b.recurring) ||
        a.title.localeCompare(b.title)
    )[0] ?? null
  );
};

export const lunarNewYearCountdown = (date: Date): EventCountdown | null => {
  let lunar = Solar.fromYmd(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  ).getLunar();

  for (let days = 0; days <= 420; days += 1) {
    if (lunar.getMonth() === 1 && lunar.getDay() === 1) {
      const solar = lunar.getSolar();
      return {
        title: 'Tết · Lunar New Year',
        date: `${solar.getYear()}-${pad2(solar.getMonth())}-${pad2(solar.getDay())}`,
        days,
        recurring: true,
      };
    }
    lunar = lunar.next(1);
  }
  return null;
};

export const formatCountdown = (
  messages: Messages,
  countdown: EventCountdown
): string => {
  if (countdown.days === 0) return messages.countdownToday;
  if (countdown.days === 1) return messages.countdownTomorrow;
  return messages.countdownInDays.replace('{count}', String(countdown.days));
};

export type SolarTermCountdown = {
  name: string;
  date: string;
  days: number;
};

export const nextSolarTermCountdown = (
  date: Date
): SolarTermCountdown | null => {
  const lunar = Solar.fromYmd(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  ).getLunar();
  const jieQi = lunar.getNextJieQi();
  if (!jieQi) return null;
  const solar = jieQi.getSolar();
  const target = utcDay(solar.getYear(), solar.getMonth() - 1, solar.getDay());
  return {
    name: jieQi.getName(),
    date: `${solar.getYear()}-${pad2(solar.getMonth())}-${pad2(solar.getDay())}`,
    days: daysBetween(target, utcDayForDate(date)),
  };
};

export type ZodiacYearCountdown = {
  zodiac: string;
  date: string;
  days: number;
};

export const nextZodiacYearCountdown = (
  date: Date
): ZodiacYearCountdown | null => {
  const tet = lunarNewYearCountdown(date);
  if (!tet) return null;
  const [year, month, day] = tet.date.split('-').map(Number);
  const lunar = Solar.fromYmd(year, month, day).getLunar();
  return {
    zodiac: zodiacEnglish(lunar.getYearShengXiao()),
    date: tet.date,
    days: tet.days,
  };
};

import type { AnnualEvent } from '@/data/events';
import { annualEvents } from '@/data/events';

export const annualEventsForDate = (date: Date): AnnualEvent[] =>
  annualEvents.filter(
    (event) =>
      event.month === date.getMonth() + 1 && event.date === date.getDate()
  );

export const annualEventMeta = (event: AnnualEvent): string =>
  [
    event.type,
    event.year > 1 ? String(event.year) : '',
    event.field,
    event.country,
  ]
    .filter(Boolean)
    .join(' · ');

export const annualEventYearsSince = (
  event: AnnualEvent,
  date: Date
): number | null =>
  event.year > 1 && event.year <= date.getFullYear()
    ? date.getFullYear() - event.year
    : null;

export const annualEventIsBirthday = (event: AnnualEvent): boolean =>
  event.type === 'birthday' || event.type === 'baptism';

export const annualEventAgeLabel = (
  event: AnnualEvent,
  date: Date
): number | null =>
  annualEventIsBirthday(event) ? annualEventYearsSince(event, date) : null;

export const annualEventAnniversary = (
  event: AnnualEvent,
  date: Date
): number | null =>
  annualEventIsBirthday(event) ? null : annualEventYearsSince(event, date);

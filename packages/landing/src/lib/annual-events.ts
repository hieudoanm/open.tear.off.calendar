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

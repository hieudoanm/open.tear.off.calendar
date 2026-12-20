import type { CalendarEvent } from '@open-tear-off-calendar/calendar';

const pad2 = (value: number): string => String(value).padStart(2, '0');

const unescapeText = (value: string): string =>
  value
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');

const escapeText = (value: string): string =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

const unfoldLines = (text: string): string[] => {
  const lines: string[] = [];
  for (const line of text.replaceAll('\r\n', '\n').split('\n')) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && lines.length > 0) {
      lines[lines.length - 1] += line.slice(1);
    } else {
      lines.push(line);
    }
  }
  return lines;
};

const parseDateValue = (
  value: string
): { date: string; time: string } | null => {
  const dateMatch = value.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (dateMatch) {
    return {
      date: `${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}`,
      time: '09:00',
    };
  }

  const dateTimeMatch = value.match(
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z?)$/
  );
  if (!dateTimeMatch) return null;
  const [, year, month, day, hours, minutes, seconds = '00', zulu] =
    dateTimeMatch;
  if (zulu) {
    const date = new Date(
      Date.UTC(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hours),
        Number(minutes),
        Number(seconds)
      )
    );
    return {
      date: `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`,
      time: `${pad2(date.getHours())}:${pad2(date.getMinutes())}`,
    };
  }
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
};

export const parseIcsEvents = (
  text: string
): Array<Omit<CalendarEvent, 'id'>> => {
  const events: Array<Omit<CalendarEvent, 'id'>> = [];
  let inEvent = false;
  let title = '';
  let start: string | null = null;
  let end: string | null = null;
  let rrule: string | null = null;

  const flush = () => {
    const startParts = start ? parseDateValue(start) : null;
    if (title.trim() && startParts) {
      const endParts = end ? parseDateValue(end) : null;
      const base: Omit<CalendarEvent, 'id'> = {
        title: unescapeText(title.trim()),
        ...startParts,
      };
      if (
        endParts &&
        endParts.date > startParts.date &&
        endParts.date <= addDays(startParts.date, 30)
      ) {
        base.endDate = endParts.date;
      }
      for (const occurrence of expandOccurrences(startParts.date, rrule)) {
        events.push({
          ...base,
          date: occurrence,
          endDate: base.endDate
            ? addDays(
                occurrence,
                Math.round(
                  (new Date(`${base.endDate}T00:00:00`).getTime() -
                    new Date(`${startParts.date}T00:00:00`).getTime()) /
                    86400000
                )
              )
            : undefined,
        });
      }
    }
    title = '';
    start = null;
    end = null;
    rrule = null;
  };

  for (const line of unfoldLines(text)) {
    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      title = '';
      start = null;
      end = null;
      rrule = null;
      continue;
    }
    if (line === 'END:VEVENT') {
      if (inEvent) flush();
      inEvent = false;
      continue;
    }
    if (!inEvent) continue;
    const separator = line.indexOf(':');
    if (separator < 0) continue;
    const property = line.slice(0, separator).split(';')[0].toUpperCase();
    const value = line.slice(separator + 1);
    if (property === 'SUMMARY') title = value;
    if (property === 'DTSTART') start = value;
    if (property === 'DTEND') end = value;
    if (property === 'RRULE') rrule = value;
  }
  return events;
};

const addDays = (date: string, days: number): string => {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};

const addMonths = (date: string, months: number): string => {
  const [year, month, day] = date.split('-').map(Number);
  const value = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(value.getUTCFullYear(), value.getUTCMonth() + 1, 0)
  ).getUTCDate();
  value.setUTCDate(Math.min(day, lastDay));
  return value.toISOString().slice(0, 10);
};

type Rrule = {
  freq: string;
  interval: number;
  count: number | null;
  until: string | null;
};

const parseRrule = (value: string): Rrule | null => {
  const parts: Record<string, string> = {};
  for (const part of value.split(';')) {
    const [key, val] = part.split('=');
    if (key && val) parts[key.toUpperCase()] = val;
  }
  if (!['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'].includes(parts.FREQ ?? '')) {
    return null;
  }
  return {
    freq: parts.FREQ,
    interval: Math.max(1, Number(parts.INTERVAL) || 1),
    count: parts.COUNT ? Number(parts.COUNT) : null,
    until: parts.UNTIL ?? null,
  };
};

const MAX_OCCURRENCES = 200;
const HORIZON_YEARS = 5;

const expandOccurrences = (
  start: string,
  rruleValue: string | null
): string[] => {
  const rule = rruleValue ? parseRrule(rruleValue) : null;
  if (!rule) return [start];

  const horizon = addDays(start, HORIZON_YEARS * 366);
  const until = rule.until
    ? (parseDateValue(rule.until)?.date ?? horizon)
    : horizon;
  const limit = until < horizon ? until : horizon;
  const occurrences: string[] = [];
  let index = 0;

  while (occurrences.length < MAX_OCCURRENCES) {
    const current =
      rule.freq === 'DAILY'
        ? addDays(start, rule.interval * index)
        : rule.freq === 'WEEKLY'
          ? addDays(start, rule.interval * 7 * index)
          : rule.freq === 'MONTHLY'
            ? addMonths(start, rule.interval * index)
            : addMonths(start, rule.interval * 12 * index);
    if (current > limit) break;
    occurrences.push(current);
    if (rule.count !== null && occurrences.length >= rule.count) break;
    index += 1;
  }
  return occurrences;
};

const localDateTime = (date: string, time: string): string =>
  `${date.replaceAll('-', '')}T${time.replace(':', '')}00`;

export const eventsToIcs = (events: CalendarEvent[]): string => {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//open.tear.off.calendar//EN',
    'CALSCALE:GREGORIAN',
    ...events.flatMap((event) => [
      'BEGIN:VEVENT',
      `UID:${event.id}@open.tear.off.calendar`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${localDateTime(event.date, event.time)}`,
      ...(event.endDate && event.endDate > event.date
        ? [`DTEND:${localDateTime(event.endDate, event.time)}`]
        : []),
      `SUMMARY:${escapeText(event.title)}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n');
};

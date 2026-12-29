import { describe, expect, it } from 'vitest';
import { eventsToIcs, parseIcsEvents } from '@/lib/ics';

describe('ICS import/export', () => {
  it('parses date-only, floating and UTC events', () => {
    const events = parseIcsEvents(`BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Birthday
DTSTART;VALUE=DATE:20261225
END:VEVENT
BEGIN:VEVENT
SUMMARY:Exam
DTSTART:20270110T093000
END:VEVENT
BEGIN:VEVENT
SUMMARY:Call
DTSTART:20261219T170000Z
END:VEVENT
END:VCALENDAR`);
    expect(events).toHaveLength(3);
    expect(events[0]).toEqual({
      title: 'Birthday',
      date: '2026-12-25',
      time: '09:00',
    });
    expect(events[1]).toEqual({
      title: 'Exam',
      date: '2027-01-10',
      time: '09:30',
    });
    expect(events[2].title).toBe('Call');
  });

  it('expands yearly RRULE recurrences', () => {
    const events = parseIcsEvents(`BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Yearly review
DTSTART:20260115T100000
RRULE:FREQ=YEARLY;COUNT=3
END:VEVENT
END:VCALENDAR`);
    expect(events.map((event) => event.date)).toEqual([
      '2026-01-15',
      '2027-01-15',
      '2028-01-15',
    ]);
  });

  it('expands weekly RRULE recurrences with an interval', () => {
    const events = parseIcsEvents(`BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Standup
DTSTART:20260105T090000
RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=3
END:VEVENT
END:VCALENDAR`);
    expect(events.map((event) => event.date)).toEqual([
      '2026-01-05',
      '2026-01-19',
      '2026-02-02',
    ]);
  });

  it('expands monthly RRULE recurrences clamped to month length', () => {
    const events = parseIcsEvents(`BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Rent
DTSTART:20260131T090000
RRULE:FREQ=MONTHLY;COUNT=3
END:VEVENT
END:VCALENDAR`);
    expect(events.map((event) => event.date)).toEqual([
      '2026-01-31',
      '2026-02-28',
      '2026-03-31',
    ]);
  });

  it('imports multi-day events through DTEND and exports them back', () => {
    const events = parseIcsEvents(`BEGIN:VCALENDAR
BEGIN:VEVENT
SUMMARY:Conference trip
DTSTART:20260310T090000
DTEND:20260313T180000
END:VEVENT
END:VCALENDAR`);
    expect(events).toHaveLength(1);
    expect(events[0].endDate).toBe('2026-03-13');

    const exported = eventsToIcs([
      {
        id: 'x',
        title: 'Conference trip',
        date: '2026-03-10',
        time: '09:00',
        endDate: '2026-03-13',
      },
    ]);
    expect(exported).toContain('DTEND:20260313T090000');
  });

  it('round-trips escaped event titles', () => {
    const [event] = parseIcsEvents(
      eventsToIcs([
        {
          id: 'one',
          title: 'Dinner, with friends; family',
          date: '2026-12-25',
          time: '18:30',
        },
      ])
    );
    expect(event).toEqual({
      title: 'Dinner, with friends; family',
      date: '2026-12-25',
      time: '18:30',
    });
  });
});

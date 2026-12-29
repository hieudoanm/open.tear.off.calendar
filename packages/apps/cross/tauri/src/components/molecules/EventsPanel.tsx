'use client';

import type { FC, FormEvent } from 'react';
import { useRef, useState } from 'react';
import {
  PiCalendarBlank,
  PiDownloadSimple,
  PiPlus,
  PiTrash,
  PiUploadSimple,
} from 'react-icons/pi';
import type { AnnualEvent } from '@/data/events';
import {
  annualEventAgeLabel,
  annualEventAnniversary,
  annualEventMeta,
} from '@/lib/annual-events';
import type { CalendarEvent } from '@open-tear-off-calendar/calendar';
import { eventDayOfSpan } from '@open-tear-off-calendar/calendar';
import type { EventCountdown } from '@/lib/date-metrics';
import { formatCountdown } from '@/lib/date-metrics';
import { eventsToIcs, parseIcsEvents } from '@/lib/ics';
import type { Messages } from '@open-tear-off-calendar/calendar';

type EventsPanelProps = {
  events: CalendarEvent[];
  nextEvent: EventCountdown | null;
  annualEvents: AnnualEvent[];
  todayKey: string;
  viewDate: Date;
  onAdd: (event: Omit<CalendarEvent, 'id'>) => void;
  onImport: (events: Array<Omit<CalendarEvent, 'id'>>) => void;
  onDelete: (id: string) => void;
  messages: Messages;
};

const EventRow: FC<{
  event: CalendarEvent;
  onDelete: (id: string) => void;
  deleteLabel: string;
  todayKey: string;
  dayOfSpanLabel: (day: number, total: number) => string;
}> = ({ event, onDelete, deleteLabel, todayKey, dayOfSpanLabel }) => (
  <li className="bg-base-200 flex items-center justify-between gap-3 rounded-xl px-4 py-3">
    <div className="min-w-0">
      <p className="truncate font-semibold">{event.title}</p>
      <p className="text-base-content/60 text-xs tabular-nums">
        {event.endDate && event.endDate > event.date
          ? `${event.date} → ${event.endDate} · ${event.time}`
          : `${event.date} · ${event.time}`}
      </p>
      {(() => {
        const span = eventDayOfSpan(event, todayKey);
        return span && span.total > 1 ? (
          <p className="text-primary mt-0.5 text-xs font-semibold">
            {dayOfSpanLabel(span.day, span.total)}
          </p>
        ) : null;
      })()}
    </div>
    <button
      type="button"
      className="btn btn-ghost btn-sm btn-square"
      aria-label={`${deleteLabel}: ${event.title}`}
      onClick={() => onDelete(event.id)}>
      <PiTrash className="h-4 w-4" />
    </button>
  </li>
);

const AnnualEventRow: FC<{
  event: AnnualEvent;
  date: Date;
  turnsLabel: (age: number) => string;
  yearsLabel: (count: number) => string;
}> = ({ event, date, turnsLabel, yearsLabel }) => {
  const age = annualEventAgeLabel(event, date);
  const anniversary = annualEventAnniversary(event, date);
  return (
    <li className="border-base-300 rounded-xl border px-4 py-3">
      <p className="font-semibold">
        {event.title}
        {age !== null ? (
          <span className="text-primary ml-2 text-xs font-semibold">
            {turnsLabel(age)}
          </span>
        ) : anniversary !== null && anniversary > 0 ? (
          <span className="text-primary ml-2 text-xs font-semibold">
            {yearsLabel(anniversary)}
          </span>
        ) : null}
      </p>
      <p className="text-base-content/60 mt-1 text-xs">
        {annualEventMeta(event)}
      </p>
    </li>
  );
};

const EventsPanel: FC<EventsPanelProps> = ({
  events,
  nextEvent,
  annualEvents,
  todayKey,
  viewDate,
  onAdd,
  onImport,
  onDelete,
  messages,
}) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayKey);
  const [time, setTime] = useState('09:00');
  const [endDate, setEndDate] = useState('');
  const [importError, setImportError] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    event: CalendarEvent;
    timeoutId: number;
  } | null>(null);

  const commitPendingDelete = (pending: {
    event: CalendarEvent;
    timeoutId: number;
  }) => {
    window.clearTimeout(pending.timeoutId);
    onDelete(pending.event.id);
  };

  const requestDelete = (id: string) => {
    const target = events.find((candidate) => candidate.id === id);
    if (!target) return;
    if (pendingDelete) commitPendingDelete(pendingDelete);
    const timeoutId = window.setTimeout(() => {
      setPendingDelete((current) => {
        if (current?.event.id === target.id) onDelete(target.id);
        return null;
      });
    }, 6000);
    setPendingDelete({ event: target, timeoutId });
  };

  const undoDelete = () => {
    if (!pendingDelete) return;
    window.clearTimeout(pendingDelete.timeoutId);
    setPendingDelete(null);
  };

  const visibleEvents = pendingDelete
    ? events.filter((event) => event.id !== pendingDelete.event.id)
    : events;
  const todayEvents = visibleEvents.filter((event) => event.date === todayKey);
  const upcomingEvents = visibleEvents
    .filter((event) => event.date > todayKey)
    .slice(0, 5);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !date) return;
    onAdd({
      title: trimmed,
      date,
      time,
      ...(endDate && endDate > date ? { endDate } : {}),
    });
    setTitle('');
    setEndDate('');
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    const imported = parseIcsEvents(await file.text());
    setImportError(imported.length === 0);
    if (imported.length > 0) onImport(imported);
    if (fileInput.current) fileInput.current.value = '';
  };

  const exportEvents = () => {
    const blob = new Blob([eventsToIcs(events)], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'open-tear-off-calendar.ics';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section>
      <div className="grid gap-5">
        <div>
          <h2 className="text-lg font-bold">{messages.events}</h2>
          <p className="text-base-content/60 mt-1 text-sm">
            {messages.storedLocally}
          </p>
        </div>

        <div className="border-base-300 rounded-xl border px-4 py-3">
          <p className="text-base-content/50 text-xs font-semibold tracking-[0.12em] uppercase">
            {messages.countdownNextEvent}
          </p>
          <p className="mt-1 text-sm font-semibold">
            {nextEvent
              ? `${nextEvent.title} · ${formatCountdown(messages, nextEvent)}`
              : messages.noUpcomingEvents}
          </p>
          {nextEvent ? (
            <p className="text-base-content/60 mt-1 text-xs tabular-nums">
              {nextEvent.date}
            </p>
          ) : null}
        </div>

        <div>
          <h3 className="text-base-content/70 mb-2 text-sm font-semibold">
            {messages.dataBackup}
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fileInput.current?.click()}>
              <PiUploadSimple className="h-4 w-4" />
              {messages.importIcs}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={exportEvents}
              disabled={events.length === 0}>
              <PiDownloadSimple className="h-4 w-4" />
              {messages.exportIcs}
            </button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept=".ics,text/calendar"
            className="hidden"
            onChange={(event) => void importFile(event.target.files?.[0])}
          />
          {importError ? (
            <p className="text-error mt-2 text-sm">{messages.icsImportError}</p>
          ) : null}
        </div>

        {annualEvents.length > 0 ? (
          <div>
            <h3 className="text-base-content/70 mb-2 text-sm font-semibold">
              {messages.annualEvents}
            </h3>
            <ul className="space-y-2">
              {annualEvents.map((event) => (
                <AnnualEventRow
                  key={`${event.title}-${event.year}`}
                  event={event}
                  date={viewDate}
                  turnsLabel={(age) =>
                    messages.turnsAge.replace('{age}', String(age))
                  }
                  yearsLabel={(count) =>
                    messages.anniversaryYears.replace('{count}', String(count))
                  }
                />
              ))}
            </ul>
          </div>
        ) : null}

        <div>
          <h3 className="text-base-content/70 mb-2 text-sm font-semibold">
            {messages.personalEvents}
          </h3>
          {todayEvents.length === 0 ? (
            <div className="border-base-300 flex flex-col items-center rounded-xl border border-dashed px-5 py-8 text-center">
              <PiCalendarBlank className="text-base-content/35 mb-3 h-9 w-9" />
              <p className="font-semibold">{messages.noEventsToday}</p>
              <p className="text-base-content/60 mt-1 text-sm">
                {messages.addReminder}
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {todayEvents.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  onDelete={requestDelete}
                  deleteLabel={messages.deleteEvent}
                  todayKey={todayKey}
                  dayOfSpanLabel={(day, total) =>
                    messages.dayOfSpan
                      .replace('{day}', String(day))
                      .replace('{total}', String(total))
                  }
                />
              ))}
            </ul>
          )}
        </div>

        {upcomingEvents.length > 0 ? (
          <div>
            <h3 className="text-base-content/70 mb-2 text-sm font-semibold">
              {messages.upcoming}
            </h3>
            <ul className="space-y-2">
              {upcomingEvents.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  onDelete={requestDelete}
                  deleteLabel={messages.deleteEvent}
                  todayKey={todayKey}
                  dayOfSpanLabel={(day, total) =>
                    messages.dayOfSpan
                      .replace('{day}', String(day))
                      .replace('{total}', String(total))
                  }
                />
              ))}
            </ul>
          </div>
        ) : null}

        <form onSubmit={submit} className="grid gap-3">
          <input
            className="input input-bordered w-full"
            placeholder={messages.eventTitle}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label={messages.eventTitle}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              className="input input-bordered w-full"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              aria-label={messages.eventDate}
            />
            <input
              className="input input-bordered w-full"
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
              aria-label={messages.eventTime}
            />
          </div>
          <input
            className="input input-bordered w-full"
            type="date"
            value={endDate}
            min={date}
            onChange={(event) => setEndDate(event.target.value)}
            aria-label={messages.endDateOptional}
            title={messages.endDateOptional}
          />
          <p className="text-base-content/50 -mt-2 text-xs">
            {messages.endDateOptional}
          </p>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!title.trim()}>
            <PiPlus className="h-4 w-4" />
            {messages.addEvent}
          </button>
        </form>
      </div>
      {pendingDelete ? (
        <div className="toast toast-center sticky bottom-2 z-20">
          <div className="alert alert-neutral flex items-center gap-3 shadow-lg">
            <span className="text-sm">
              {messages.eventDeleted}: {pendingDelete.event.title}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={undoDelete}>
              {messages.undo}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default EventsPanel;

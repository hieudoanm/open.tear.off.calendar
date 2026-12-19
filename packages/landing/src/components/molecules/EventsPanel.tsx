'use client';

import type { FC, FormEvent } from 'react';
import { useState } from 'react';
import { PiCalendarBlank, PiPlus, PiTrash } from 'react-icons/pi';
import type { AnnualEvent } from '@/data/events';
import { annualEventMeta } from '@/lib/annual-events';
import type { CalendarEvent } from '@/lib/calendar';
import type { Messages } from '@/lib/i18n';

type EventsPanelProps = {
  events: CalendarEvent[];
  annualEvents: AnnualEvent[];
  todayKey: string;
  onAdd: (event: Omit<CalendarEvent, 'id'>) => void;
  onDelete: (id: string) => void;
  messages: Messages;
};

const EventRow: FC<{
  event: CalendarEvent;
  onDelete: (id: string) => void;
  deleteLabel: string;
}> = ({ event, onDelete, deleteLabel }) => (
  <li className="bg-base-200 flex items-center justify-between gap-3 rounded-xl px-4 py-3">
    <div className="min-w-0">
      <p className="truncate font-semibold">{event.title}</p>
      <p className="text-base-content/60 text-xs tabular-nums">
        {event.date} · {event.time}
      </p>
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

const AnnualEventRow: FC<{ event: AnnualEvent }> = ({ event }) => (
  <li className="border-base-300 rounded-xl border px-4 py-3">
    <p className="font-semibold">{event.title}</p>
    <p className="text-base-content/60 mt-1 text-xs">
      {annualEventMeta(event)}
    </p>
  </li>
);

const EventsPanel: FC<EventsPanelProps> = ({
  events,
  annualEvents,
  todayKey,
  onAdd,
  onDelete,
  messages,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayKey);
  const [time, setTime] = useState('09:00');
  const todayEvents = events.filter((event) => event.date === todayKey);
  const upcomingEvents = events
    .filter((event) => event.date > todayKey)
    .slice(0, 5);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !date) return;
    onAdd({ title: trimmed, date, time });
    setTitle('');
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
                  onDelete={onDelete}
                  deleteLabel={messages.deleteEvent}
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
                  onDelete={onDelete}
                  deleteLabel={messages.deleteEvent}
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
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!title.trim()}>
            <PiPlus className="h-4 w-4" />
            {messages.addEvent}
          </button>
        </form>
      </div>
    </section>
  );
};

export default EventsPanel;

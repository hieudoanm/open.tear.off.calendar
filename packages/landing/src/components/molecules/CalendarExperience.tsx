'use client';

import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PiX } from 'react-icons/pi';
import CalendarPanel from '@/components/molecules/CalendarPanel';
import DynamicBackground from '@/components/molecules/DynamicBackground';
import EventsPanel from '@/components/molecules/EventsPanel';
import TearOffSheet from '@/components/molecules/TearOffSheet';
import WeatherPanel from '@/components/molecules/WeatherPanel';
import { annualEventsForDate } from '@/lib/annual-events';
import type { CalendarEvent, LocationSetting } from '@/lib/calendar';
import {
  DEFAULT_LOCATION,
  dateKey,
  formatDateLong,
  formatTime,
  getLunarInfo,
  roundCoordinate,
  weatherLabel,
} from '@/lib/calendar';
import { useIsClient } from '@/lib/use-is-client';
import { useOnlineStatus } from '@/lib/use-online';
import { useWeather } from '@/lib/use-weather';
import type { Locale } from '@/lib/i18n';
import { getMessages, isLocale } from '@/lib/i18n';

const EVENTS_STORAGE_KEY = 'open-tear-off-calendar:events';
const LOCATION_STORAGE_KEY = 'open-tear-off-calendar:location';
const LOCALE_STORAGE_KEY = 'open-tear-off-calendar:locale';

const readStoredEvents = (): CalendarEvent[] => {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CalendarEvent[]) : [];
    return Array.isArray(parsed)
      ? parsed.filter(
          (event) =>
            typeof event.id === 'string' &&
            typeof event.title === 'string' &&
            typeof event.date === 'string' &&
            typeof event.time === 'string'
        )
      : [];
  } catch {
    return [];
  }
};

const readStoredLocation = (): LocationSetting => {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return DEFAULT_LOCATION;
    const parsed = JSON.parse(raw) as LocationSetting;
    if (
      typeof parsed.lat === 'number' &&
      typeof parsed.lng === 'number' &&
      parsed.lat >= -90 &&
      parsed.lat <= 90 &&
      parsed.lng >= -180 &&
      parsed.lng <= 180
    ) {
      return {
        lat: parsed.lat,
        lng: parsed.lng,
        label:
          typeof parsed.label === 'string' ? parsed.label : 'Saved location',
      };
    }
  } catch {}
  return DEFAULT_LOCATION;
};

const detectLocale = (language: string): Locale => {
  const normalized = language.toLowerCase();
  if (normalized.startsWith('zh')) {
    return normalized.includes('tw') ||
      normalized.includes('hk') ||
      normalized.includes('hant')
      ? 'zh-TW'
      : 'zh-CN';
  }
  const primary = normalized.split('-')[0];
  return isLocale(primary) ? primary : 'en';
};

const readStoredLocale = (): Locale => {
  try {
    const value = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(value)) return value;
    return detectLocale(navigator.language);
  } catch {
    return 'en';
  }
};

const sortEvents = (events: CalendarEvent[]): CalendarEvent[] =>
  [...events].sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
  );

const CalendarExperience: FC = () => {
  const ready = useIsClient();
  const [now, setNow] = useState<Date | null>(null);
  const [displayedDate, setDisplayedDate] = useState(() => new Date());
  const [viewOverride, setViewOverride] = useState<Date | null>(null);
  const [tearFrom, setTearFrom] = useState<Date | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsTab, setDetailsTab] = useState<
    'calendar' | 'events' | 'weather'
  >('calendar');
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    typeof window === 'undefined' ? [] : sortEvents(readStoredEvents())
  );
  const [location, setLocation] = useState<LocationSetting>(() =>
    typeof window === 'undefined' ? DEFAULT_LOCATION : readStoredLocation()
  );
  const [locale, setLocale] = useState<Locale>(() =>
    typeof window === 'undefined' ? 'en' : readStoredLocale()
  );
  const displayedDateRef = useRef(displayedDate);
  const isOnline = useOnlineStatus();
  const { weather, status, refresh } = useWeather(location, isOnline, ready);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setNow(new Date()));
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!detailsOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailsOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [detailsOpen]);

  useEffect(() => {
    if (!ready) return;

    let timeoutId = 0;
    let finishId = 0;
    let stopped = false;

    const schedule = () => {
      window.clearTimeout(timeoutId);
      if (stopped) return;
      const current = new Date();
      const midnight = new Date(current);
      midnight.setHours(24, 0, 0, 0);
      timeoutId = window.setTimeout(
        advance,
        Math.max(0, midnight.getTime() - current.getTime())
      );
    };

    function advance() {
      const current = new Date();
      const previous = displayedDateRef.current;
      if (dateKey(current) === dateKey(previous)) {
        schedule();
        return;
      }

      displayedDateRef.current = current;
      setTearFrom(previous);
      setDisplayedDate(current);
      window.clearTimeout(finishId);
      finishId = window.setTimeout(() => setTearFrom(null), 1450);
      schedule();
    }

    const syncWhenVisible = () => {
      if (document.visibilityState === 'visible') advance();
    };

    schedule();
    document.addEventListener('visibilitychange', syncWhenVisible);
    window.addEventListener('focus', syncWhenVisible);

    return () => {
      stopped = true;
      window.clearTimeout(timeoutId);
      window.clearTimeout(finishId);
      document.removeEventListener('visibilitychange', syncWhenVisible);
      window.removeEventListener('focus', syncWhenVisible);
    };
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
    } catch {}
  }, [events, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
    } catch {}
  }, [location, ready]);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (!ready) return;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {}
  }, [locale, ready]);

  const useCurrentLocation = useCallback(() => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: roundCoordinate(position.coords.latitude),
          lng: roundCoordinate(position.coords.longitude),
          label: 'Current location',
        });
      },
      () => undefined,
      { enableHighAccuracy: false, maximumAge: 10 * 60 * 1000, timeout: 10000 }
    );
  }, []);

  const addEvent = useCallback((event: Omit<CalendarEvent, 'id'>) => {
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setEvents((current) => sortEvents([...current, { ...event, id }]));
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setEvents((current) => current.filter((event) => event.id !== id));
  }, []);

  const visibleDate = viewOverride ?? displayedDate;
  const visibleDateKey = dateKey(visibleDate);
  const isToday = visibleDateKey === dateKey(displayedDate);
  const messages = useMemo(() => getMessages(locale), [locale]);
  const visibleEvents = useMemo(
    () => events.filter((event) => event.date === visibleDateKey),
    [events, visibleDateKey]
  );
  const visibleAnnualEvents = useMemo(
    () => annualEventsForDate(visibleDate),
    [visibleDate]
  );
  const lunar = useMemo(() => getLunarInfo(visibleDate), [visibleDate]);
  const weatherSummary = weather
    ? `${Math.round(weather.low)}°/${Math.round(weather.high)}° · ${weatherLabel(
        weather.weatherCode,
        messages
      )}`
    : undefined;

  const shiftDay = useCallback(
    (days: number) => {
      const next = new Date(visibleDate);
      next.setDate(next.getDate() + days);
      setViewOverride(next);
    },
    [visibleDate]
  );
  const goToToday = useCallback(() => setViewOverride(null), []);

  return (
    <div className="h-screen overflow-hidden bg-neutral-950 supports-[height:100dvh]:h-dvh">
      <section className="relative flex h-full flex-col overflow-hidden">
        {ready ? (
          <DynamicBackground key={visibleDateKey} date={visibleDate} />
        ) : (
          <div className="absolute inset-0 bg-neutral-950" />
        )}

        <div className="relative z-10 flex min-h-0 flex-1">
          {ready ? (
            <TearOffSheet
              date={visibleDate}
              lunar={lunar}
              tearFrom={isToday ? tearFrom : null}
              eventCount={visibleEvents.length + visibleAnnualEvents.length}
              firstEventTitle={
                visibleEvents[0]?.title ?? visibleAnnualEvents[0]?.title
              }
              weatherSummary={weatherSummary}
              timeLabel={
                now ? formatTime(now, locale) : messages.loadingLocalTime
              }
              isOffline={!isOnline}
              onDetails={() => setDetailsOpen(true)}
              onPreviousDay={() => shiftDay(-1)}
              onNextDay={() => shiftDay(1)}
              onToday={goToToday}
              isToday={isToday}
              locale={locale}
              messages={messages}
              className="h-full w-full"
            />
          ) : (
            <div className="h-full w-full animate-pulse bg-white/18" />
          )}
        </div>
      </section>

      {detailsOpen ? (
        <div
          className="modal modal-open"
          role="dialog"
          aria-modal="true"
          aria-label={messages.calendarDetails}>
          <div className="modal-box border-base-300 max-h-[86vh] max-w-2xl overflow-y-auto border p-0 shadow-none">
            <div className="border-base-300 bg-base-100 sticky top-0 z-10 flex items-start justify-between gap-4 border-b px-5 py-4">
              <div>
                <h2 className="text-lg font-bold">{messages.todaysDetails}</h2>
                <p className="text-base-content/60 text-sm">
                  {formatDateLong(visibleDate, locale)}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-square"
                aria-label={messages.closeDetails}
                onClick={() => setDetailsOpen(false)}>
                <PiX className="h-4 w-4" />
              </button>
            </div>
            <div
              className="border-base-300 flex gap-2 border-b px-4 py-3 lg:px-5"
              role="tablist"
              aria-label={messages.calendarDetails}>
              <button
                type="button"
                role="tab"
                aria-selected={detailsTab === 'calendar'}
                className={`btn btn-sm ${detailsTab === 'calendar' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDetailsTab('calendar')}>
                {messages.calendar}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailsTab === 'events'}
                className={`btn btn-sm ${detailsTab === 'events' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDetailsTab('events')}>
                {messages.events}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailsTab === 'weather'}
                className={`btn btn-sm ${detailsTab === 'weather' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDetailsTab('weather')}>
                {messages.weather}
              </button>
            </div>
            <div className="p-4 lg:p-5">
              {detailsTab === 'calendar' ? (
                <CalendarPanel
                  date={visibleDate}
                  lunar={lunar}
                  locale={locale}
                  messages={messages}
                  onLocaleChange={setLocale}
                />
              ) : detailsTab === 'events' ? (
                <EventsPanel
                  key={visibleDateKey}
                  events={events}
                  annualEvents={visibleAnnualEvents}
                  todayKey={visibleDateKey}
                  onAdd={addEvent}
                  onDelete={deleteEvent}
                  messages={messages}
                />
              ) : (
                <WeatherPanel
                  key={`${location.lat},${location.lng}`}
                  location={location}
                  weather={weather}
                  status={status}
                  isOnline={isOnline}
                  onLocationChange={setLocation}
                  onUseCurrentLocation={useCurrentLocation}
                  onRefresh={refresh}
                  messages={messages}
                />
              )}
            </div>
          </div>
          <button
            type="button"
            className="modal-backdrop"
            aria-label={messages.closeDetails}
            onClick={() => setDetailsOpen(false)}
          />
        </div>
      ) : null}
    </div>
  );
};

export default CalendarExperience;

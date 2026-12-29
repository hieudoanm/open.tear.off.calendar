'use client';

import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PiX } from 'react-icons/pi';
import CalendarPanel from '@/components/molecules/CalendarPanel';
import DynamicBackground from '@/components/molecules/DynamicBackground';
import EpochPanel from '@/components/molecules/EpochPanel';
import EventsPanel from '@/components/molecules/EventsPanel';
import TasksPanel from '@/components/molecules/TasksPanel';
import SettingsPanel from '@/components/molecules/SettingsPanel';
import { TearOffSheet } from '@open-tear-off-calendar/calendar';
import WeekStrip from '@/components/molecules/WeekStrip';
import WeatherPanel from '@/components/molecules/WeatherPanel';
import { annualEventsForDate } from '@/lib/annual-events';
import { annualEvents } from '@/data/events';
import {
  moonPhaseForDate,
  sunPositionNow,
  sunTimesForDate,
} from '@/lib/astronomy';
import type { AccentScheme } from '@/lib/accent';
import { ACCENT_STORAGE_KEY, isAccentScheme } from '@/lib/accent';
import type {
  CalendarEvent,
  LocationSetting,
} from '@open-tear-off-calendar/calendar';
import {
  DEFAULT_LOCATION,
  dateKey,
  eventOccursOn,
  formatDateLong,
  formatTime,
  getLunarInfo,
  parseCustomQuotes,
  roundCoordinate,
  weatherLabel,
} from '@open-tear-off-calendar/calendar';
import { allPhotoKeys, photoByKey } from '@/lib/photo-store';
import { useWakeLock } from '@/lib/use-wake-lock';
import {
  annualEventCountdown,
  formatCountdown,
  isoWeekInfo,
  lunarNewYearCountdown,
  nextEventCountdown,
  nextSolarTermCountdown,
  nextZodiacYearCountdown,
  personalEventCountdown,
  yearProgress,
} from '@/lib/date-metrics';
import { publicHolidaysFor } from '@/data/public-holidays';
import type { HolidayRegion } from '@/data/public-holidays';
import { playChime, playTearSound, primeAudio } from '@/lib/sounds';
import {
  notificationPermissionGranted,
  requestNotificationPermission,
  sendEventNotification,
} from '@/lib/notify';
import type { CalendarPreferences } from '@/lib/preferences';
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  burnInOffset,
  isNightDimmingActive,
  isSunDimmingActive,
  readPreferences,
} from '@/lib/preferences';
import { useBattery } from '@/lib/use-battery';
import { useIsClient } from '@open-tear-off-calendar/calendar';
import { useOnlineStatus } from '@/lib/use-online';
import { useWeather } from '@/lib/use-weather';
import type { Locale } from '@open-tear-off-calendar/calendar';
import { getMessages, isLocale } from '@open-tear-off-calendar/calendar';
import type { CalendarTask } from '@/lib/tasks';
import {
  TASKS_STORAGE_KEY,
  normalizeTask,
  readStoredTasks,
  tasksDueOn,
} from '@/lib/tasks';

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

const readStoredAccentScheme = (): AccentScheme => {
  try {
    const value = localStorage.getItem(ACCENT_STORAGE_KEY);
    if (isAccentScheme(value)) return value;
  } catch {}
  return 'mono';
};

type UrlConfig = {
  location?: LocationSetting;
  locale?: Locale;
  accent?: AccentScheme;
  preferences: Partial<CalendarPreferences>;
};

const readUrlConfig = (): UrlConfig => {
  const config: UrlConfig = { preferences: {} };
  try {
    const params = new URLSearchParams(window.location.search);
    if ([...params.keys()].length === 0) return config;
    const lat = Number(params.get('lat'));
    const lng = Number(params.get('lng'));
    if (
      params.has('lat') &&
      params.has('lng') &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      config.location = {
        lat: roundCoordinate(lat),
        lng: roundCoordinate(lng),
        label: params.get('label') ?? 'URL location',
      };
    }
    const paramLocale = params.get('locale');
    if (paramLocale && isLocale(paramLocale)) config.locale = paramLocale;
    const paramAccent = params.get('accent');
    if (paramAccent && isAccentScheme(paramAccent)) config.accent = paramAccent;
    const region = params.get('region');
    if (region) config.preferences.region = region;
    const mode = params.get('mode');
    if (mode === 'sheet' || mode === 'clock' || mode === 'week') {
      config.preferences.displayMode = mode;
    }
    const font = params.get('font');
    if (
      font === 'classic' ||
      font === 'sans' ||
      font === 'serif' ||
      font === 'handwriting'
    ) {
      config.preferences.sheetFont = font;
    }
    const tear = params.get('tear');
    if (
      tear === 'tear' ||
      tear === 'fade' ||
      tear === 'slide' ||
      tear === 'random'
    ) {
      config.preferences.tearStyle = tear;
    }
    const scale = params.get('scale');
    if (scale === 'normal' || scale === 'large' || scale === 'largest') {
      config.preferences.textScale = scale;
    }
    const secondary = params.get('secondary');
    if (secondary) config.preferences.secondaryLocale = secondary;
    const dimming = params.get('dimming');
    if (dimming === 'sunset' || dimming === 'schedule') {
      config.preferences.nightDimmingEnabled = true;
      config.preferences.nightDimmingMode = dimming;
    } else if (dimming === 'off') {
      config.preferences.nightDimmingEnabled = false;
    }
    if (params.get('slideshow') === 'on') {
      config.preferences.slideshowEnabled = true;
    }
    if (params.get('slideshow') === 'off') {
      config.preferences.slideshowEnabled = false;
    }
    if (params.get('wakeLock') === 'on') config.preferences.keepScreenOn = true;
  } catch {}
  return config;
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
    'calendar' | 'events' | 'tasks' | 'weather' | 'epoch' | 'settings'
  >('calendar');
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    typeof window === 'undefined' ? [] : sortEvents(readStoredEvents())
  );
  const [tasks, setTasks] = useState<CalendarTask[]>(() =>
    typeof window === 'undefined' ? [] : readStoredTasks(localStorage)
  );
  const [location, setLocation] = useState<LocationSetting>(() =>
    typeof window === 'undefined'
      ? DEFAULT_LOCATION
      : (readUrlConfig().location ?? readStoredLocation())
  );
  const [locale, setLocale] = useState<Locale>(() =>
    typeof window === 'undefined'
      ? 'en'
      : (readUrlConfig().locale ?? readStoredLocale())
  );
  const [accentScheme, setAccentScheme] = useState<AccentScheme>(() =>
    typeof window === 'undefined'
      ? 'mono'
      : (readUrlConfig().accent ?? readStoredAccentScheme())
  );
  const [preferences, setPreferences] = useState<CalendarPreferences>(() =>
    typeof window === 'undefined'
      ? DEFAULT_PREFERENCES
      : { ...readPreferences(), ...readUrlConfig().preferences }
  );
  const [photoKeys, setPhotoKeys] = useState<IDBValidKey[]>([]);
  const [photosVersion, setPhotosVersion] = useState(0);
  const [slideshowUrl, setSlideshowUrl] = useState<string | null>(null);
  const displayedDateRef = useRef(displayedDate);
  const preferencesRef = useRef(preferences);
  useEffect(() => {
    preferencesRef.current = preferences;
  }, [preferences]);
  const lastChimeHourRef = useRef(-1);
  const isOnline = useOnlineStatus();
  const { weather, status, refresh } = useWeather(location, isOnline, ready);
  useWakeLock(preferences.keepScreenOn && ready);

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
      if (preferencesRef.current.tearSound) playTearSound();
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
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {}
  }, [tasks, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
    } catch {}
  }, [location, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accentScheme);
    } catch {}
  }, [accentScheme, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        PREFERENCES_STORAGE_KEY,
        JSON.stringify(preferences)
      );
    } catch {}
  }, [preferences, ready]);

  useEffect(() => {
    document.documentElement.lang = locale;
    if (!ready) return;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {}
  }, [locale, ready]);

  useEffect(() => {
    if (!ready || !preferences.notificationsEnabled) return;
    let cancelled = false;
    let interval = 0;

    const notifyDueEvents = () => {
      const current = new Date();
      const currentKey = dateKey(current);
      for (const event of events) {
        if (event.date !== currentKey) continue;
        const [hours, minutes] = event.time.split(':').map(Number);
        if (!Number.isFinite(hours) || !Number.isFinite(minutes)) continue;
        const eventTime = new Date(current);
        eventTime.setHours(hours, minutes, 0, 0);
        const difference = eventTime.getTime() - current.getTime();
        if (difference < -30_000 || difference > 60_000) continue;
        const notificationKey = `open-tear-off-calendar:notified:${event.id}:${event.date}:${event.time}`;
        try {
          if (localStorage.getItem(notificationKey)) continue;
          localStorage.setItem(notificationKey, '1');
          sendEventNotification(
            event.title,
            `${event.date} · ${event.time}`,
            event.id
          );
        } catch {}
      }
    };

    void notificationPermissionGranted().then((granted) => {
      if (cancelled || !granted) return;
      notifyDueEvents();
      interval = window.setInterval(notifyDueEvents, 30_000);
    });
    return () => {
      cancelled = true;
      if (interval) window.clearInterval(interval);
    };
  }, [events, preferences.notificationsEnabled, ready]);

  useEffect(() => {
    if (!ready) return;
    const prime = () => primeAudio();
    window.addEventListener('pointerdown', prime, { once: true });
    return () => window.removeEventListener('pointerdown', prime);
  }, [ready]);

  useEffect(() => {
    if (!now || !preferences.hourlyChime) return;
    if (now.getMinutes() !== 0 || now.getSeconds() > 2) return;
    const hourKey = now.getHours() + now.getDate() * 24;
    if (lastChimeHourRef.current === hourKey) return;
    lastChimeHourRef.current = hourKey;
    playChime();
  }, [now, preferences.hourlyChime]);

  useEffect(() => {
    if (!ready || !preferences.slideshowEnabled) return;
    let cancelled = false;
    allPhotoKeys()
      .then((keys) => {
        if (!cancelled) setPhotoKeys(keys);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [ready, preferences.slideshowEnabled, photosVersion]);

  const activePhotoKey =
    preferences.slideshowEnabled && photoKeys.length > 0 && now
      ? photoKeys[
          Math.floor(now.getTime() / (5 * 60 * 1000)) % photoKeys.length
        ]
      : null;

  useEffect(() => {
    if (!activePhotoKey) return;
    let cancelled = false;
    void photoByKey(activePhotoKey)
      .then((blob) => {
        if (cancelled || !blob) return;
        const url = URL.createObjectURL(blob);
        setSlideshowUrl((current) => {
          if (current) URL.revokeObjectURL(current);
          return url;
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [activePhotoKey]);

  const bumpPhotosVersion = useCallback(
    () => setPhotosVersion((version) => version + 1),
    []
  );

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

  const importEvents = useCallback(
    (imported: Array<Omit<CalendarEvent, 'id'>>) => {
      const createId = () =>
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setEvents((current) => {
        const seen = new Set(
          current.map((event) => `${event.title}|${event.date}|${event.time}`)
        );
        const additions = imported
          .filter((event) => {
            const key = `${event.title}|${event.date}|${event.time}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          })
          .map((event) => ({ ...event, id: createId() }));
        return sortEvents([...current, ...additions]);
      });
    },
    []
  );

  const deleteEvent = useCallback((id: string) => {
    setEvents((current) => current.filter((event) => event.id !== id));
  }, []);

  const createId = () =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const addTask = useCallback(
    (task: Omit<CalendarTask, 'id' | 'done' | 'createdAt'>) => {
      setTasks((current) => [
        ...current,
        {
          ...task,
          id: createId(),
          done: false,
          createdAt: dateKey(new Date()),
        },
      ]);
    },
    []
  );

  const toggleTask = useCallback((id: string) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  const updatePreferences = useCallback(
    (patch: Partial<CalendarPreferences>) => {
      if (patch.notificationsEnabled) {
        void requestNotificationPermission().then((granted) => {
          if (!granted) {
            setPreferences((current) => ({
              ...current,
              notificationsEnabled: false,
            }));
          }
        });
      }
      setPreferences((current) => ({ ...current, ...patch }));
    },
    []
  );

  const visibleDate = viewOverride ?? displayedDate;
  const visibleDateKey = dateKey(visibleDate);
  const isToday = visibleDateKey === dateKey(displayedDate);
  const messages = useMemo(() => getMessages(locale), [locale]);
  const visibleEvents = useMemo(
    () => events.filter((event) => eventOccursOn(event, visibleDateKey)),
    [events, visibleDateKey]
  );
  const dueTasks = useMemo(
    () => tasksDueOn(tasks, visibleDateKey),
    [tasks, visibleDateKey]
  );
  const tomorrowKey = useMemo(() => {
    const tomorrow = new Date(visibleDate);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return dateKey(tomorrow);
  }, [visibleDate]);
  const tomorrowEvents = useMemo(() => {
    const personal = events.filter((event) =>
      eventOccursOn(event, tomorrowKey)
    );
    const annual = annualEvents.filter(
      (event) =>
        event.month === Number(tomorrowKey.slice(5, 7)) &&
        event.date === Number(tomorrowKey.slice(8, 10))
    );
    return [
      ...personal.map((event) => event.title),
      ...annual.map((event) => event.title),
    ];
  }, [events, tomorrowKey]);
  const visibleAnnualEvents = useMemo(
    () => annualEventsForDate(visibleDate),
    [visibleDate]
  );
  const lunar = useMemo(() => getLunarInfo(visibleDate), [visibleDate]);
  const sunTimes = useMemo(
    () => sunTimesForDate(visibleDate, location),
    [visibleDate, location]
  );
  const moonPhase = useMemo(
    () => moonPhaseForDate(visibleDate, location),
    [visibleDate, location]
  );
  const isoWeek = useMemo(() => isoWeekInfo(visibleDate), [visibleDate]);
  const progress = useMemo(() => yearProgress(visibleDate), [visibleDate]);
  const eventCountdown = useMemo(
    () => nextEventCountdown(visibleDate, events, annualEvents),
    [visibleDate, events]
  );
  const tetCountdown = useMemo(
    () => lunarNewYearCountdown(visibleDate),
    [visibleDate]
  );
  const featuredCountdown = useMemo(() => {
    const selection = preferences.featuredCountdown;
    if (selection === 'next') return eventCountdown;
    if (selection.startsWith('personal:')) {
      const event = events.find(
        (candidate) => candidate.id === selection.slice('personal:'.length)
      );
      return event ? personalEventCountdown(visibleDate, event) : tetCountdown;
    }
    if (selection.startsWith('annual:')) {
      const event = annualEvents[Number(selection.slice('annual:'.length))];
      return event ? annualEventCountdown(visibleDate, event) : tetCountdown;
    }
    return tetCountdown;
  }, [
    preferences.featuredCountdown,
    eventCountdown,
    events,
    visibleDate,
    tetCountdown,
  ]);
  const resolveCountdownSelection = useCallback(
    (selection: string) => {
      if (selection === 'next') return eventCountdown;
      if (selection === 'tet') return tetCountdown;
      if (selection.startsWith('personal:')) {
        const event = events.find(
          (candidate) => candidate.id === selection.slice('personal:'.length)
        );
        return event ? personalEventCountdown(visibleDate, event) : null;
      }
      if (selection.startsWith('annual:')) {
        const event = annualEvents[Number(selection.slice('annual:'.length))];
        return event ? annualEventCountdown(visibleDate, event) : null;
      }
      return null;
    },
    [eventCountdown, tetCountdown, events, visibleDate]
  );
  const pinnedCountdowns = useMemo(
    () =>
      preferences.pinnedCountdowns
        .map((selection) => resolveCountdownSelection(selection))
        .filter((countdown) => countdown !== null)
        .slice(0, 5),
    [preferences.pinnedCountdowns, resolveCountdownSelection]
  );
  const sunPosition = useMemo(
    () => (now ? sunPositionNow(now, location) : null),
    [now, location]
  );
  const holidays = useMemo(
    () =>
      publicHolidaysFor(
        visibleDate,
        preferences.region as HolidayRegion | 'none'
      ),
    [visibleDate, preferences.region]
  );
  const solarTermCountdown = useMemo(
    () => nextSolarTermCountdown(visibleDate),
    [visibleDate]
  );
  const zodiacYearCountdown = useMemo(
    () => nextZodiacYearCountdown(visibleDate),
    [visibleDate]
  );
  const customQuotes = useMemo(
    () => parseCustomQuotes(preferences.customQuotesText),
    [preferences.customQuotesText]
  );
  const countdownOptions = useMemo(
    () => [
      { value: 'tet', label: messages.countdownTetOption },
      { value: 'next', label: messages.countdownAutomatic },
      ...events.map((event) => ({
        value: `personal:${event.id}`,
        label: `${messages.personalEvents}: ${event.title} · ${event.date}`,
      })),
      ...annualEvents.map((event, index) => ({
        value: `annual:${index}`,
        label: `${messages.annualEvents}: ${event.title} · ${event.month}/${event.date}`,
      })),
    ],
    [events, messages]
  );
  const battery = useBattery();
  const weatherSummary = weather
    ? `${Math.round(weather.low)}°/${Math.round(weather.high)}° · ${weatherLabel(
        weather.weatherCode,
        messages
      )}`
    : undefined;

  const exportBackup = useCallback(() => {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      events,
      tasks,
      location,
      locale,
      accentScheme,
      preferences,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'open-tear-off-calendar-backup.json';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [events, tasks, location, locale, accentScheme, preferences]);

  const importBackup = useCallback((file: File) => {
    void file.text().then((text) => {
      try {
        const backup = JSON.parse(text) as {
          events?: CalendarEvent[];
          tasks?: CalendarTask[];
          location?: LocationSetting;
          locale?: Locale;
          accentScheme?: AccentScheme;
          preferences?: Partial<CalendarPreferences>;
        };
        if (!backup || typeof backup !== 'object') return;
        if (Array.isArray(backup.events)) {
          localStorage.setItem(
            EVENTS_STORAGE_KEY,
            JSON.stringify(backup.events)
          );
        }
        if (Array.isArray(backup.tasks)) {
          const restored = backup.tasks
            .map((task) => normalizeTask(task))
            .filter((task): task is CalendarTask => task !== null);
          localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(restored));
        }
        if (backup.location) {
          localStorage.setItem(
            LOCATION_STORAGE_KEY,
            JSON.stringify(backup.location)
          );
        }
        if (backup.locale)
          localStorage.setItem(LOCALE_STORAGE_KEY, backup.locale);
        if (backup.accentScheme) {
          localStorage.setItem(ACCENT_STORAGE_KEY, backup.accentScheme);
        }
        if (backup.preferences) {
          localStorage.setItem(
            PREFERENCES_STORAGE_KEY,
            JSON.stringify({ ...DEFAULT_PREFERENCES, ...backup.preferences })
          );
        }
        window.location.reload();
      } catch {
        window.alert('Backup import failed');
      }
    });
  }, []);

  const shiftDay = useCallback(
    (days: number) => {
      const next = new Date(visibleDate);
      next.setDate(next.getDate() + days);
      setViewOverride(next);
    },
    [visibleDate]
  );
  const goToToday = useCallback(() => setViewOverride(null), []);
  const dimmingActive = now
    ? preferences.nightDimmingMode === 'sunset'
      ? preferences.nightDimmingEnabled &&
        isSunDimmingActive(now, sunTimes.sunrise, sunTimes.sunset)
      : isNightDimmingActive(now, preferences)
    : false;
  const displayOffset = burnInOffset(
    now ?? displayedDate,
    preferences.burnInProtection
  );
  const resolvedTearStyle = useMemo((): 'tear' | 'fade' | 'slide' => {
    if (preferences.tearStyle !== 'random') return preferences.tearStyle;
    let hash = 0;
    for (const char of visibleDateKey) {
      hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    }
    return (['tear', 'fade', 'slide'] as const)[hash % 3];
  }, [preferences.tearStyle, visibleDateKey]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const handleTouchStart = useCallback((event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);
  const handleTouchEnd = useCallback(
    (event: React.TouchEvent) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || detailsOpen) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      shiftDay(dx < 0 ? 1 : -1);
    },
    [detailsOpen, shiftDay]
  );

  return (
    <div
      data-accent={ready ? accentScheme : 'mono'}
      className="h-screen overflow-hidden bg-neutral-950 supports-[height:100dvh]:h-dvh">
      <section className="relative flex h-full flex-col overflow-hidden">
        {ready ? (
          <DynamicBackground
            key={visibleDateKey}
            date={visibleDate}
            photoUrl={preferences.slideshowEnabled ? slideshowUrl : null}
          />
        ) : (
          <div className="absolute inset-0 bg-neutral-950" />
        )}

        <div
          className="print-sheet-area relative z-10 flex min-h-0 flex-1 transition-transform duration-700 ease-linear"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          style={
            {
              transform: `translate(${displayOffset.x}px, ${displayOffset.y}px)`,
              zoom:
                preferences.textScale === 'largest'
                  ? 1.28
                  : preferences.textScale === 'large'
                    ? 1.14
                    : 1,
            } as React.CSSProperties
          }>
          {ready && preferences.displayMode === 'week' ? (
            <WeekStrip
              date={visibleDate}
              today={displayedDate}
              events={events}
              locale={locale}
              messages={messages}
              timeLabel={
                now ? formatTime(now, locale) : messages.loadingLocalTime
              }
              isOffline={!isOnline}
              onSelectDate={(day) =>
                setViewOverride(
                  dateKey(day) === dateKey(displayedDate) ? null : day
                )
              }
              onPreviousDay={() => shiftDay(-7)}
              onNextDay={() => shiftDay(7)}
              onToday={goToToday}
              onDetails={() => setDetailsOpen(true)}
              isToday={isToday}
            />
          ) : ready ? (
            <TearOffSheet
              date={visibleDate}
              lunar={lunar}
              tearFrom={isToday ? tearFrom : null}
              tearStyle={resolvedTearStyle}
              eventCount={
                visibleEvents.length +
                visibleAnnualEvents.length +
                dueTasks.length
              }
              firstEventTitle={
                dueTasks[0]?.title ??
                visibleEvents[0]?.title ??
                visibleAnnualEvents[0]?.title
              }
              weatherSummary={weatherSummary}
              nextEventSummary={
                featuredCountdown && featuredCountdown.days > 0
                  ? `${featuredCountdown.title} · ${formatCountdown(messages, featuredCountdown)}`
                  : undefined
              }
              tomorrowEventSummary={
                tomorrowEvents.length > 0
                  ? `${messages.tomorrowLabel}: ${tomorrowEvents[0]}${tomorrowEvents.length > 1 ? ` +${tomorrowEvents.length - 1}` : ''}`
                  : undefined
              }
              customQuotes={customQuotes}
              displayMode={
                preferences.displayMode === 'week'
                  ? 'sheet'
                  : preferences.displayMode
              }
              holidays={holidays}
              sheetFont={preferences.sheetFont}
              secondaryLocale={preferences.secondaryLocale}
              quoteCategories={preferences.quoteCategories}
              clockCountdownSummary={
                featuredCountdown
                  ? `${featuredCountdown.title} · ${formatCountdown(messages, featuredCountdown)}`
                  : undefined
              }
              dayMetricsSummary={`W${isoWeek.week} · ${progress.dayOfYear}/${progress.daysInYear}`}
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

      {dimmingActive ? (
        <div className="pointer-events-none fixed inset-0 z-30 bg-black/45" />
      ) : null}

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
              className="border-base-300 flex flex-wrap gap-2 border-b px-4 py-3 lg:px-5"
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
                aria-selected={detailsTab === 'tasks'}
                className={`btn btn-sm ${detailsTab === 'tasks' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDetailsTab('tasks')}>
                {messages.tasks}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailsTab === 'weather'}
                className={`btn btn-sm ${detailsTab === 'weather' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDetailsTab('weather')}>
                {messages.weather}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailsTab === 'epoch'}
                className={`btn btn-sm ${detailsTab === 'epoch' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDetailsTab('epoch')}>
                {messages.epoch}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailsTab === 'settings'}
                className={`btn btn-sm ${detailsTab === 'settings' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setDetailsTab('settings')}>
                {messages.settings}
              </button>
            </div>
            <div className="p-4 lg:p-5">
              {detailsTab === 'calendar' ? (
                <CalendarPanel
                  date={visibleDate}
                  lunar={lunar}
                  locale={locale}
                  messages={messages}
                  sunTimes={sunTimes}
                  moonPhase={moonPhase}
                  isoWeek={isoWeek}
                  progress={progress}
                  nextEvent={eventCountdown}
                  tetCountdown={tetCountdown}
                  featuredCountdown={featuredCountdown}
                  preferences={preferences}
                  today={displayedDate}
                  onSelectDate={(selected) => setViewOverride(selected)}
                  sunPosition={sunPosition}
                  pinnedCountdowns={pinnedCountdowns}
                  solarTermCountdown={solarTermCountdown}
                  zodiacYearCountdown={zodiacYearCountdown}
                  holidays={holidays}
                />
              ) : detailsTab === 'events' ? (
                <EventsPanel
                  key={visibleDateKey}
                  events={events}
                  nextEvent={eventCountdown}
                  annualEvents={visibleAnnualEvents}
                  todayKey={visibleDateKey}
                  viewDate={visibleDate}
                  onAdd={addEvent}
                  onImport={importEvents}
                  onDelete={deleteEvent}
                  messages={messages}
                />
              ) : detailsTab === 'tasks' ? (
                <TasksPanel
                  tasks={tasks}
                  todayKey={dateKey(displayedDate)}
                  onAdd={addTask}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                  messages={messages}
                />
              ) : detailsTab === 'weather' ? (
                <WeatherPanel
                  key={`${location.lat},${location.lng}`}
                  location={location}
                  locale={locale}
                  sunTimes={sunTimes}
                  weather={weather}
                  status={status}
                  isOnline={isOnline}
                  onLocationChange={setLocation}
                  onUseCurrentLocation={useCurrentLocation}
                  onRefresh={refresh}
                  messages={messages}
                />
              ) : detailsTab === 'epoch' ? (
                <EpochPanel messages={messages} />
              ) : (
                <SettingsPanel
                  accentScheme={accentScheme}
                  battery={battery}
                  countdownOptions={countdownOptions}
                  locale={locale}
                  messages={messages}
                  preferences={preferences}
                  onAccentSchemeChange={setAccentScheme}
                  onLocaleChange={setLocale}
                  onPreferencesChange={updatePreferences}
                  onPhotosChanged={bumpPhotosVersion}
                  onExportBackup={exportBackup}
                  onImportBackup={importBackup}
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

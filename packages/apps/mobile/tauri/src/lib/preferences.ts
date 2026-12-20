export type DisplayMode = 'sheet' | 'clock' | 'week';
export type TearStyle = 'tear' | 'fade' | 'slide' | 'random';
export type SheetFont = 'classic' | 'sans' | 'serif' | 'handwriting';
export type TextScale = 'normal' | 'large' | 'largest';

export type CalendarPreferences = {
  featuredCountdown: string;
  pinnedCountdowns: string[];
  displayMode: DisplayMode;
  textScale: TextScale;
  keepScreenOn: boolean;
  slideshowEnabled: boolean;
  customQuotesText: string;
  region: string;
  nightDimmingMode: 'schedule' | 'sunset';
  tearSound: boolean;
  hourlyChime: boolean;
  showAuspiciousHours: boolean;
  showReligiousObservances: boolean;
  showLunarFestivals: boolean;
  nightDimmingEnabled: boolean;
  nightDimmingStart: string;
  nightDimmingEnd: string;
  burnInProtection: boolean;
  notificationsEnabled: boolean;
  tearStyle: TearStyle;
  sheetFont: SheetFont;
  secondaryLocale: string;
  quoteCategories: string[];
};

export const DEFAULT_PREFERENCES: CalendarPreferences = {
  featuredCountdown: 'tet',
  pinnedCountdowns: [],
  displayMode: 'sheet',
  textScale: 'normal',
  keepScreenOn: false,
  slideshowEnabled: false,
  customQuotesText: '',
  region: 'none',
  nightDimmingMode: 'schedule',
  tearSound: false,
  hourlyChime: false,
  showAuspiciousHours: true,
  showReligiousObservances: true,
  showLunarFestivals: true,
  nightDimmingEnabled: false,
  nightDimmingStart: '22:00',
  nightDimmingEnd: '06:00',
  burnInProtection: false,
  notificationsEnabled: false,
  tearStyle: 'tear',
  sheetFont: 'classic',
  secondaryLocale: 'none',
  quoteCategories: [],
};

export const PREFERENCES_STORAGE_KEY = 'open-tear-off-calendar:preferences';

export const readPreferences = (): CalendarPreferences => {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<CalendarPreferences>;
    const merged = { ...DEFAULT_PREFERENCES, ...parsed };
    if (!Array.isArray(merged.pinnedCountdowns)) merged.pinnedCountdowns = [];
    if (!Array.isArray(merged.quoteCategories)) merged.quoteCategories = [];
    return merged;
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

const minutesOfDay = (value: string): number => {
  const [hours, minutes] = value.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
};

export const isNightDimmingActive = (
  date: Date,
  preferences: CalendarPreferences
): boolean => {
  if (!preferences.nightDimmingEnabled) return false;
  const current = date.getHours() * 60 + date.getMinutes();
  const start = minutesOfDay(preferences.nightDimmingStart);
  const end = minutesOfDay(preferences.nightDimmingEnd);
  return start <= end
    ? current >= start && current < end
    : current >= start || current < end;
};

export const burnInOffset = (
  date: Date,
  enabled: boolean
): { x: number; y: number } => {
  if (!enabled) return { x: 0, y: 0 };
  const slot = Math.floor(date.getTime() / (10 * 60 * 1000)) % 9;
  return { x: (slot % 3) - 1, y: Math.floor(slot / 3) - 1 };
};

export const isSunDimmingActive = (
  date: Date,
  sunrise: Date | null,
  sunset: Date | null
): boolean => {
  if (!sunrise || !sunset) return false;
  return date < sunrise || date > sunset;
};

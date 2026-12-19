export type HolidayRegion = 'VN' | 'US' | 'DE' | 'FR' | 'IT' | 'JP' | 'KR';

export const HOLIDAY_REGIONS: { code: HolidayRegion; label: string }[] = [
  { code: 'VN', label: 'Việt Nam' },
  { code: 'US', label: 'United States' },
  { code: 'DE', label: 'Deutschland' },
  { code: 'FR', label: 'France' },
  { code: 'IT', label: 'Italia' },
  { code: 'JP', label: '日本' },
  { code: 'KR', label: '대한민국' },
];

type FixedHoliday = {
  month: number;
  day: number;
  name: string;
  regions: HolidayRegion[];
};

const FIXED_HOLIDAYS: FixedHoliday[] = [
  {
    month: 1,
    day: 1,
    name: 'New Year’s Day',
    regions: ['VN', 'US', 'DE', 'FR', 'IT', 'JP', 'KR'],
  },
  { month: 1, day: 6, name: 'Epiphany', regions: ['DE', 'IT'] },
  { month: 2, day: 11, name: 'National Foundation Day', regions: ['JP'] },
  { month: 3, day: 1, name: 'Independence Movement Day', regions: ['KR'] },
  { month: 3, day: 8, name: 'International Women’s Day', regions: ['VN'] },
  { month: 4, day: 25, name: 'Liberation Day', regions: ['IT'] },
  { month: 4, day: 29, name: 'Shōwa Day', regions: ['JP'] },
  { month: 4, day: 30, name: 'Reunification Day', regions: ['VN'] },
  {
    month: 5,
    day: 1,
    name: 'Labour Day',
    regions: ['VN', 'DE', 'FR', 'IT', 'KR'],
  },
  { month: 5, day: 3, name: 'Constitution Memorial Day', regions: ['JP'] },
  { month: 5, day: 4, name: 'Greenery Day', regions: ['JP'] },
  { month: 5, day: 5, name: 'Children’s Day', regions: ['JP', 'KR'] },
  { month: 5, day: 8, name: 'Victory in Europe Day', regions: ['FR'] },
  { month: 6, day: 2, name: 'Republic Day', regions: ['IT'] },
  { month: 6, day: 6, name: 'Memorial Day', regions: ['KR'] },
  { month: 6, day: 1, name: 'International Children’s Day', regions: ['VN'] },
  { month: 7, day: 4, name: 'Independence Day', regions: ['US'] },
  { month: 7, day: 14, name: 'Bastille Day', regions: ['FR'] },
  { month: 7, day: 27, name: 'War Invalids and Martyrs’ Day', regions: ['VN'] },
  {
    month: 8,
    day: 15,
    name: 'Assumption of Mary',
    regions: ['DE', 'FR', 'IT'],
  },
  { month: 8, day: 15, name: 'National Liberation Day', regions: ['KR'] },
  { month: 9, day: 2, name: 'National Day', regions: ['VN'] },
  { month: 10, day: 3, name: 'German Unity Day', regions: ['DE'] },
  { month: 10, day: 3, name: 'National Foundation Day', regions: ['KR'] },
  { month: 10, day: 9, name: 'Hangul Day', regions: ['KR'] },
  { month: 10, day: 31, name: 'Reformation Day', regions: ['DE'] },
  { month: 11, day: 1, name: 'All Saints’ Day', regions: ['DE', 'FR', 'IT'] },
  { month: 11, day: 3, name: 'Culture Day', regions: ['JP'] },
  { month: 11, day: 11, name: 'Armistice Day', regions: ['FR'] },
  { month: 11, day: 11, name: 'Veterans Day', regions: ['US'] },
  { month: 11, day: 23, name: 'Labour Thanksgiving Day', regions: ['JP'] },
  { month: 12, day: 8, name: 'Immaculate Conception', regions: ['IT'] },
  {
    month: 12,
    day: 25,
    name: 'Christmas Day',
    regions: ['US', 'DE', 'FR', 'IT', 'KR'],
  },
  { month: 12, day: 26, name: 'Saint Stephen’s Day', regions: ['DE', 'IT'] },
];

const pad2 = (value: number): string => String(value).padStart(2, '0');

const easterSunday = (year: number): Date => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
};

const nthWeekday = (
  year: number,
  month: number,
  weekday: number,
  n: number
): Date => {
  const first = new Date(year, month, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  return new Date(year, month, 1 + offset + (n - 1) * 7);
};

const lastWeekday = (year: number, month: number, weekday: number): Date => {
  const last = new Date(year, month + 1, 0);
  const offset = (last.getDay() - weekday + 7) % 7;
  return new Date(year, month + 1, -offset);
};

const keyOf = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const movableHolidays = (
  year: number,
  region: HolidayRegion
): Map<string, string> => {
  const map = new Map<string, string>();
  const easter = easterSunday(year);
  const addDays = (date: Date, days: number): Date =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

  if (['DE', 'FR', 'IT'].includes(region)) {
    map.set(keyOf(addDays(easter, 1)), 'Easter Monday');
  }
  if (['DE', 'FR'].includes(region)) {
    map.set(keyOf(addDays(easter, 39)), 'Ascension Day');
  }
  if (region === 'DE') {
    map.set(keyOf(addDays(easter, -2)), 'Good Friday');
    map.set(keyOf(addDays(easter, 50)), 'Whit Monday');
  }
  if (region === 'US') {
    map.set(keyOf(nthWeekday(year, 0, 1, 3)), 'Martin Luther King Jr. Day');
    map.set(keyOf(nthWeekday(year, 1, 1, 3)), 'Presidents’ Day');
    map.set(keyOf(lastWeekday(year, 4, 1)), 'Memorial Day');
    map.set(keyOf(nthWeekday(year, 8, 1, 1)), 'Labor Day');
    map.set(keyOf(nthWeekday(year, 10, 4, 4)), 'Thanksgiving Day');
  }
  if (region === 'JP') {
    map.set(keyOf(nthWeekday(year, 0, 1, 2)), 'Coming of Age Day');
    map.set(keyOf(nthWeekday(year, 6, 1, 3)), 'Marine Day');
    map.set(keyOf(nthWeekday(year, 8, 1, 3)), 'Respect for the Aged Day');
    map.set(keyOf(nthWeekday(year, 9, 1, 2)), 'Sports Day');
    map.set(keyOf(new Date(year, 1, 23)), 'Emperor’s Birthday');
    map.set(keyOf(new Date(year, 7, 11)), 'Mountain Day');
  }
  return map;
};

export const publicHolidaysFor = (
  date: Date,
  region: HolidayRegion | 'none'
): string[] => {
  if (region === 'none') return [];
  const names: string[] = [];
  for (const holiday of FIXED_HOLIDAYS) {
    if (
      holiday.regions.includes(region) &&
      holiday.month === date.getMonth() + 1 &&
      holiday.day === date.getDate()
    ) {
      names.push(holiday.name);
    }
  }
  const movable = movableHolidays(date.getFullYear(), region).get(keyOf(date));
  if (movable) names.push(movable);
  return names;
};

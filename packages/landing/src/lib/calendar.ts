import { Solar } from 'lunar-typescript';
import quotesData from '../../../data/quotes.json';
import type { Messages } from '@/lib/i18n';

export type Quote = {
  author: string;
  quote: string;
};

const QUOTES = quotesData as Quote[];

export type LunarInfo = {
  day: number;
  month: number;
  year: number;
  dayLabel: string;
  monthLabel: string;
  isLeapMonth: boolean;
  yearGanZhi: string;
  zodiac: string;
  festival: string | null;
  solarTerm: string | null;
};

export type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  note?: string;
};

export type WeatherSnapshot = {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  high: number;
  low: number;
  updatedAt: string;
};

export type WeatherStatus =
  'idle' | 'loading' | 'live' | 'cached' | 'offline' | 'error';

export type LocationSetting = {
  lat: number;
  lng: number;
  label: string;
};

export const DEFAULT_LOCATION: LocationSetting = {
  lat: 10.8231,
  lng: 106.6297,
  label: 'Ho Chi Minh City',
};

const ZODIAC_EN: Record<string, string> = {
  鼠: 'Rat',
  牛: 'Ox',
  虎: 'Tiger',
  兔: 'Rabbit',
  龙: 'Dragon',
  蛇: 'Snake',
  马: 'Horse',
  羊: 'Goat',
  猴: 'Monkey',
  鸡: 'Rooster',
  狗: 'Dog',
  猪: 'Pig',
};

export const dateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getLunarInfo = (date: Date): LunarInfo => {
  const solar = Solar.fromYmd(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
  const lunar = solar.getLunar();
  const lunarMonth = Math.abs(lunar.getMonth());
  const festivals = [...lunar.getFestivals(), ...solar.getFestivals()];
  const solarTerm = lunar.getJieQi();
  return {
    day: lunar.getDay(),
    month: lunarMonth,
    year: lunar.getYear(),
    dayLabel: lunar.getDayInChinese(),
    monthLabel: lunar.getMonthInChinese(),
    isLeapMonth: lunar.getMonth() < 0,
    yearGanZhi: lunar.getYearInGanZhi(),
    zodiac: ZODIAC_EN[lunar.getYearShengXiao()] ?? lunar.getYearShengXiao(),
    festival: festivals[0] ?? null,
    solarTerm: solarTerm || null,
  };
};

export const quoteForDate = (date: Date): Quote => {
  const key = dateKey(date);
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return QUOTES[hash % QUOTES.length];
};

export const formatTime = (date: Date, locale?: string): string =>
  new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);

export const formatDateLong = (date: Date, locale?: string): string =>
  new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);

export const formatWeekday = (date: Date, locale?: string): string =>
  new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date);

export const formatMonthYear = (date: Date, locale?: string): string =>
  new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
    date
  );

const weatherKey = (code: number): keyof Messages => {
  if (code === 0) return 'clearSky';
  if (code <= 2) return 'partlyCloudy';
  if (code === 3) return 'overcast';
  if (code <= 48) return 'fog';
  if (code <= 57) return 'drizzle';
  if (code <= 67) return 'rain';
  if (code <= 77) return 'snow';
  if (code <= 82) return 'rainShowers';
  if (code <= 86) return 'snowShowers';
  if (code <= 99) return 'thunderstorm';
  return 'unknown';
};

export const weatherLabel = (code: number, messages?: Messages): string => {
  const key = weatherKey(code);
  return messages?.[key] ?? getEnglishWeatherLabel(code);
};

const getEnglishWeatherLabel = (code: number): string => {
  if (code === 0) return 'Clear sky';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Unknown';
};

export const seededHues = (date: Date): [number, number, number] => {
  const key = dateKey(date).replaceAll('-', '');
  let seed = 0;
  for (const char of key) seed = (seed * 31 + Number(char)) % 360;
  return [seed, (seed + 42) % 360, (seed + 168) % 360];
};

export const backgroundColor = (date: Date): string => {
  const [a, , c] = seededHues(date);
  return `hsl(0 0% ${8 + ((a + c) % 8)}%)`;
};

export const backgroundArtwork = (date: Date): string => {
  const [a, b, c] = seededHues(date);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="hsl(0 0% ${10 + (c % 5)}%)"/><circle cx="${170 + a}" cy="250" r="310" fill="hsl(0 0% 34%)" opacity="0.24"/><circle cx="880" cy="${430 + (b % 180)}" r="250" fill="hsl(0 0% 46%)" opacity="0.2"/><rect x="-120" y="1120" width="1320" height="420" rx="210" fill="hsl(0 0% 18%)" opacity="0.78"/><polygon points="0,1540 280,1130 520,1540" fill="hsl(0 0% 22%)"/><polygon points="360,1540 650,1020 1080,1540" fill="hsl(0 0% 16%)"/><rect y="1538" width="1080" height="382" fill="hsl(0 0% 7%)"/><circle cx="836" cy="252" r="76" fill="hsl(0 0% 88%)" opacity="0.9"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

export const weatherCacheKey = (location: LocationSetting): string =>
  `tear-off-weather:${location.lat.toFixed(4)},${location.lng.toFixed(4)}`;

export const roundCoordinate = (value: number): number =>
  Math.round(value * 10000) / 10000;

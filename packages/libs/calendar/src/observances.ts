const DAY_MS = 24 * 60 * 60 * 1000;

const utcDate = (year: number, monthIndex: number, day: number): Date =>
  new Date(Date.UTC(year, monthIndex, day, 12));

const sameUtcDay = (date: Date, target: Date): boolean =>
  date.getUTCFullYear() === target.getUTCFullYear() &&
  date.getUTCMonth() === target.getUTCMonth() &&
  date.getUTCDate() === target.getUTCDate();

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
  const monthCorrection = Math.floor((a + 11 * h + 22 * l) / 451);
  const monthIndex = Math.floor((h + l - 7 * monthCorrection + 114) / 31) - 1;
  const day = ((h + l - 7 * monthCorrection + 114) % 31) + 1;
  return utcDate(year, monthIndex, day);
};

const addUtcDays = (date: Date, days: number): Date =>
  new Date(date.getTime() + days * DAY_MS);

export const christianObservances = (date: Date): string[] => {
  const utc = utcDate(date.getFullYear(), date.getMonth(), date.getDate());
  const easter = easterSunday(utc.getUTCFullYear());
  const observances: Array<[number, string]> = [
    [-46, 'Ash Wednesday'],
    [-7, 'Palm Sunday'],
    [-2, 'Good Friday'],
    [0, 'Easter Sunday'],
    [1, 'Easter Monday'],
    [39, 'Ascension Day'],
    [49, 'Pentecost'],
  ];
  return observances
    .filter(([offset]) => sameUtcDay(utc, addUtcDays(easter, offset)))
    .map(([, name]) => name);
};

const islamicDateParts = (
  date: Date
): { month: number; day: number } | null => {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-civil', {
      day: 'numeric',
      month: 'numeric',
      timeZone: 'UTC',
    });
    const parts = formatter.formatToParts(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12)
    );
    const month = Number(parts.find((part) => part.type === 'month')?.value);
    const day = Number(parts.find((part) => part.type === 'day')?.value);
    return Number.isFinite(month) && Number.isFinite(day)
      ? { month, day }
      : null;
  } catch {
    return null;
  }
};

export const islamicObservances = (date: Date): string[] => {
  const parts = islamicDateParts(date);
  if (!parts) return [];
  const key = `${parts.month}/${parts.day}`;
  const names: Record<string, string> = {
    '1/1': 'Islamic New Year (tabular)',
    '1/10': 'Ashura (tabular)',
    '3/12': 'Mawlid (tabular)',
    '9/1': 'Ramadan begins (tabular)',
    '10/1': 'Eid al-Fitr (tabular)',
    '12/10': 'Eid al-Adha (tabular)',
  };
  return names[key] ? [names[key]] : [];
};

const hebrewDateParts = (date: Date): { month: string; day: number } | null => {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-hebrew', {
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    });
    const parts = formatter.formatToParts(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12)
    );
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = Number(parts.find((part) => part.type === 'day')?.value);
    return month && Number.isFinite(day) ? { month, day } : null;
  } catch {
    return null;
  }
};

export const hebrewObservances = (date: Date): string[] => {
  const parts = hebrewDateParts(date);
  if (!parts) return [];
  const key = `${parts.month}/${parts.day}`;
  const names: Record<string, string> = {
    'Tishri/1': 'Rosh Hashanah',
    'Tishri/10': 'Yom Kippur',
    'Tishri/15': 'Sukkot begins',
    'Kislev/25': 'Hanukkah begins',
    'Nisan/15': 'Passover begins',
    'Sivan/6': 'Shavuot',
    'Av/9': 'Tisha B’Av',
  };
  return names[key] ? [names[key]] : [];
};

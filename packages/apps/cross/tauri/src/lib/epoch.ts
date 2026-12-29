export const DAY_MS = 86_400_000;

export type EpochMode = 'toDate' | 'toEpoch';

export const toUtcString = (ms: number): string | null => {
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.toISOString().replace('T', ' ').slice(0, 19)} UTC`;
};

export const toEpoch = (localValue: string): number | null => {
  const date = new Date(localValue);
  return Number.isNaN(date.getTime()) ? null : date.getTime();
};

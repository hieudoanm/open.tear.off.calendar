export const ACCENT_STORAGE_KEY = 'open-tear-off-calendar:accent';

export const ACCENT_SCHEMES = ['mono', 'red', 'blue', 'green'] as const;

export type AccentScheme = (typeof ACCENT_SCHEMES)[number];

export const isAccentScheme = (value: string | null): value is AccentScheme =>
  ACCENT_SCHEMES.some((scheme) => scheme === value);

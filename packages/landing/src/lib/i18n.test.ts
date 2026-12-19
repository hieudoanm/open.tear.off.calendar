import { describe, expect, it } from 'vitest';
import {
  LOCALES,
  getMessages,
  isLocale,
  moonPhaseMessage,
  zodiacMessage,
} from '@/lib/i18n';

describe('locale registry', () => {
  it('supports nine locales', () => {
    expect(LOCALES).toHaveLength(9);
  });

  it('validates locale codes strictly', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('vi')).toBe(true);
    expect(isLocale('zh-CN')).toBe(true);
    expect(isLocale('zh-TW')).toBe(true);
    expect(isLocale('en-US')).toBe(false);
    expect(isLocale('')).toBe(false);
    expect(isLocale(null)).toBe(false);
    expect(isLocale('es')).toBe(false);
  });
});

describe('message completeness', () => {
  const en = getMessages('en');
  const enKeys = Object.keys(en) as Array<keyof typeof en>;

  it('english has a substantial message set', () => {
    expect(enKeys.length).toBeGreaterThan(150);
  });

  it.each(LOCALES.map((locale) => locale.code))(
    '%s overrides produce no missing keys',
    (code) => {
      const messages = getMessages(code);
      for (const key of enKeys) {
        expect(messages[key], `missing ${key} in ${code}`).toBeDefined();
        expect(typeof messages[key]).toBe('string');
      }
    }
  );

  it.each(LOCALES.map((locale) => locale.code))(
    '%s translations are non-empty',
    (code) => {
      const messages = getMessages(code);
      for (const key of enKeys) {
        expect(messages[key].length, `empty ${key} in ${code}`).toBeGreaterThan(
          0
        );
      }
    }
  );

  it('non-english locales actually translate core strings', () => {
    expect(getMessages('vi').today).not.toBe(getMessages('en').today);
    expect(getMessages('de').today).not.toBe(getMessages('en').today);
    expect(getMessages('ja').today).not.toBe(getMessages('en').today);
  });
});

describe('zodiac and moon phase messages', () => {
  it('resolves zodiac names per locale', () => {
    expect(zodiacMessage(getMessages('en'), 'Horse')).toBe('Horse');
    expect(zodiacMessage(getMessages('vi'), 'Horse')).not.toBe('Horse');
  });

  it('falls back to the raw zodiac when unknown', () => {
    expect(zodiacMessage(getMessages('en'), 'Unknown')).toBe('Unknown');
  });

  it('resolves moon phase labels', () => {
    for (const phase of [
      'new',
      'waxingCrescent',
      'firstQuarter',
      'waxingGibbous',
      'full',
      'waningGibbous',
      'lastQuarter',
      'waningCrescent',
    ] as const) {
      expect(moonPhaseMessage(getMessages('en'), phase).length).toBeGreaterThan(
        0
      );
    }
  });
});

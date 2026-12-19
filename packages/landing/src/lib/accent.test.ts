import { describe, expect, it } from 'vitest';
import { ACCENT_SCHEMES, isAccentScheme } from '@/lib/accent';

describe('accent schemes', () => {
  it('accepts every defined scheme', () => {
    for (const scheme of ACCENT_SCHEMES) {
      expect(isAccentScheme(scheme)).toBe(true);
    }
  });

  it('rejects unknown values', () => {
    expect(isAccentScheme('purple')).toBe(false);
    expect(isAccentScheme('')).toBe(false);
    expect(isAccentScheme(null)).toBe(false);
    expect(isAccentScheme('RED')).toBe(false);
  });
});
